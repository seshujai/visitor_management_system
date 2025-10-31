const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const nodemailer = require("nodemailer");
const { v4: uuidv4 } = require("uuid");
const { Pool } = require("pg");

const app = express();
app.use(cors());
app.use(bodyParser.json());

const PORT = 5000;

// PostgreSQL connection
const pool = new Pool({
  user: 'postgres', // change this
  host: 'localhost',
  database: 'visitor_management', // change this
  password: '12345', // change this
  port: 5432,
});

// --- Nodemailer transporter using Gmail ---
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "kishore.rnaipl@gmail.com",
    pass: "xxbwotrbsczgsvue",
  },
});

// --- Endpoint: Submit visitor form ---
app.post("/api/visitor", async (req, res) => {
  try {
    const visitor = {
      id: uuidv4(),
      ...req.body,
      status: "pending",
      timestamp: new Date().toISOString(),
      approvedTime: null,
    };

    // Convert gadgets array to proper JSON string
    const gadgetsJson = JSON.stringify(visitor.gadgets);

    // Insert into PostgreSQL
    const query = `
      INSERT INTO visitors (
        id, name, phone, email, company, invitor_name, invitor_email,
        purpose, expected_time, security_mail, gadgets, gadget_details,
        with_people, people_names, form_date, status, timestamp, approved_time
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
      RETURNING *;
    `;

    const values = [
      visitor.id,
      visitor.name,
      visitor.phone,
      visitor.email,
      visitor.company,
      visitor.invitorName,
      visitor.invitorEmail,
      visitor.purpose,
      visitor.expectedTime,
      visitor.securityMail,
      gadgetsJson, // Now properly formatted JSON
      visitor.gadgetDetails,
      visitor.withPeople,
      visitor.peopleNames,
      visitor.formDate,
      visitor.status,
      visitor.timestamp,
      visitor.approvedTime
    ];

    const result = await pool.query(query, values);
    console.log("✅ Data inserted into PostgreSQL:", result.rows[0]);

    // Rest of your email code remains the same...
    const approveLink = `http://localhost:${PORT}/api/visitor-action/${visitor.id}/approve`;
    const declineLink = `http://localhost:${PORT}/api/visitor-action/${visitor.id}/decline`;

    await transporter.sendMail({
      from: `"Visitor Pass System" <kishore.rnaipl@gmail.com>`,
      to: visitor.invitorEmail,
      subject: "Visitor Approval Request",
      html: `
        <h3>Visitor Approval Request</h3>
        <p><strong>Visitor Name:</strong> ${visitor.name}</p>
        <p><strong>Phone:</strong> ${visitor.phone}</p>
        <p><strong>Email:</strong> ${visitor.email}</p>
        <p><strong>Company:</strong> ${visitor.company}</p>
        <p><strong>Purpose:</strong> ${visitor.purpose}</p>
        <p><strong>Expected Time:</strong> ${visitor.expectedTime}</p>
        <p><strong>Gadgets:</strong> ${Array.isArray(visitor.gadgets) ? visitor.gadgets.join(", ") : visitor.gadgets}</p>
        <p><strong>With People:</strong> ${visitor.withPeople}</p>
        <p><strong>People Names:</strong> ${visitor.peopleNames}</p>
        <br/>
        <a href="${approveLink}" style="padding:10px 20px;background-color:green;color:white;text-decoration:none;margin-right:10px;border-radius:5px;">Approve</a>
        <a href="${declineLink}" style="padding:10px 20px;background-color:red;color:white;text-decoration:none;border-radius:5px;">Decline</a>
      `,
    });

    console.log("✅ Approval email sent to invitor:", visitor.invitorEmail);
    res.json({ success: true, message: "Visitor submitted and approval mail sent!" });
  } catch (err) {
    console.error("❌ Error inserting into PostgreSQL:", err);
    res.status(500).json({ success: false, message: "Error saving visitor data" });
  }
});
// --- Endpoint: Approve / Decline ---
app.get("/api/visitor-action/:id/:action", async (req, res) => {
  const { id, action } = req.params;
  
  try {
    // Get visitor from PostgreSQL
    const visitorResult = await pool.query('SELECT * FROM visitors WHERE id = $1', [id]);
    const visitor = visitorResult.rows[0];
    
    if (!visitor) return res.send("<h2>Visitor not found.</h2>");

    const newStatus = action === "approve" ? "approved" : "declined";
    const approvedTime = new Date().toISOString();

    // Update status in PostgreSQL
    await pool.query(
      'UPDATE visitors SET status = $1, approved_time = $2 WHERE id = $3',
      [newStatus, approvedTime, id]
    );

    console.log(`📩 Visitor ${visitor.name} ${newStatus}`);

    if (action === "approve") {
      // ✅ Send mail to SECURITY only when approved
      await transporter.sendMail({
        from: `"Visitor Pass System" <kishore.rnaipl@gmail.com>`,
        to: visitor.security_mail,
        subject: "Approved Visitor Notification",
        html: `
          <h3>Visitor Approved</h3>
          <p><strong>Visitor Name:</strong> ${visitor.name}</p>
          <p><strong>Phone:</strong> ${visitor.phone}</p>
          <p><strong>Email:</strong> ${visitor.email}</p>
          <p><strong>Company:</strong> ${visitor.company}</p>
          <p><strong>Purpose:</strong> ${visitor.purpose}</p>
          <p><strong>Expected Time:</strong> ${visitor.expected_time}</p>
          <p><strong>Gadgets:</strong> ${Array.isArray(visitor.gadgets) ? visitor.gadgets.join(", ") : visitor.gadgets}</p>
          <p><strong>Gadget Details:</strong> ${visitor.gadget_details}</p>
          <p><strong>With People:</strong> ${visitor.with_people}</p>
          <p><strong>People Names:</strong> ${visitor.people_names}</p>
          <p><strong>Invitor:</strong> ${visitor.invitor_name} (${visitor.invitor_email})</p>
          <p><strong>Status:</strong> Approved</p>
        `,
      });
      console.log("✅ Mail sent to security:", visitor.security_mail);
    } else {
      // ❌ Send rejection mail to the VISITOR when declined
      await transporter.sendMail({
        from: `"Visitor Pass System" <kishore.rnaipl@gmail.com>`,
        to: visitor.email,
        subject: "Visitor Pass Rejected",
        html: `
          <h3>Your Visitor Pass Request was Rejected</h3>
          <p>Dear ${visitor.name},</p>
          <p>We regret to inform you that your visitor request to meet <strong>${visitor.invitor_name}</strong> has been <strong>rejected</strong>.</p>
          <p><strong>Purpose:</strong> ${visitor.purpose}</p>
          <p><strong>Company:</strong> ${visitor.company}</p>
          <p><strong>Requested Time:</strong> ${visitor.expected_time}</p>
          <br/>
          <p>Thank you for your understanding.</p>
        `,
      });
      console.log("❌ Rejection mail sent to visitor:", visitor.email);
    }
  } catch (err) {
    console.error("⚠️ Error updating PostgreSQL or sending email:", err);
  }

  res.send(`
    <html>
      <head>
        <title>Visitor ${action === "approve" ? "Approved" : "Declined"}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 30px; text-align: center; }
          h2 { color: ${action === "approve" ? "green" : "red"}; }
        </style>
      </head>
      <body>
        <h2>Visitor ${action === "approve" ? "APPROVED" : "DECLINED"} successfully!</h2>
        <p>An email has been sent to ${action === "approve" ? "Security" : "the Visitor"}.</p>
      </body>
    </html>
  `);
});

// --- Dashboard Endpoints ---
app.get("/api/visitors", async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM visitors ORDER BY timestamp DESC');
    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching visitors:", err);
    res.status(500).json({ error: "Failed to fetch visitors" });
  }
});

app.get("/api/approved-visitors", async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM visitors WHERE status = $1 ORDER BY timestamp DESC', ['approved']);
    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching approved visitors:", err);
    res.status(500).json({ error: "Failed to fetch approved visitors" });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});