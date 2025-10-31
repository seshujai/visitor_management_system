import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  CircularProgress,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  TextField,
  InputAdornment,
  Menu,
  MenuItem,
  Divider,
} from "@mui/material";
import { styled } from "@mui/system";

// Simple Search Icon Component
const SearchIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M21 21L16.65 16.65M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z"
      stroke="#1976d2"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Simple Filter Icon Component
const FilterIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M3 4.6C3 4.03995 3 3.75992 3.10899 3.54601C3.20487 3.35785 3.35785 3.20487 3.54601 3.10899C3.75992 3 4.03995 3 4.6 3H19.4C19.9601 3 20.2401 3 20.454 3.10899C20.6422 3.20487 20.7951 3.35785 20.891 3.54601C21 3.75992 21 4.03995 21 4.6V6.33726C21 6.58185 21 6.70414 20.9724 6.81923C20.9479 6.92127 20.9075 7.01881 20.8526 7.10828C20.7908 7.2092 20.7043 7.29568 20.5314 7.46863L14.4686 13.5314C14.2957 13.7043 14.2092 13.7908 14.1474 13.8917C14.0925 13.9812 14.0521 14.0787 14.0276 14.1808C14 14.2959 14 14.4182 14 14.6627V17L10 21V14.6627C10 14.4182 10 14.2959 9.97237 14.1808C9.94787 14.0787 9.90747 13.9812 9.85264 13.8917C9.7908 13.7908 9.70432 13.7043 9.53137 13.5314L3.46863 7.46863C3.29568 7.29568 3.2092 7.2092 3.14736 7.10828C3.09253 7.01881 3.05213 6.92127 3.02763 6.81923C3 6.70414 3 6.58185 3 6.33726V4.6Z"
      stroke="white"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Simple Download Icon Component
const DownloadIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V15M7 10L12 15M12 15L17 10M12 15V3"
      stroke="white"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const Header = styled(Box)({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "15px 30px",
  backgroundColor: "#0d47a1",
  color: "white",
  boxShadow: "0px 2px 10px rgba(0,0,0,0.2)",
});

const Logo = styled("img")({
  height: "90px",
});

const StyledTableCell = styled(TableCell)({
  padding: "16px 20px",
  fontSize: "14px",
  fontFamily: "'Roboto', 'Helvetica', 'Arial', sans-serif",
  whiteSpace: "nowrap",
  borderRight: "1px solid #e0e0e0",
  "&:last-child": {
    borderRight: "none",
  },
});

const StyledHeaderCell = styled(TableCell)({
  padding: "18px 20px",
  fontSize: "15px",
  fontWeight: "600",
  fontFamily: "'Roboto', 'Helvetica', 'Arial', sans-serif",
  color: "white",
  whiteSpace: "nowrap",
  borderRight: "1px solid rgba(255,255,255,0.2)",
  "&:last-child": {
    borderRight: "none",
  },
});

export default function Dashboard() {
  const [visitors, setVisitors] = useState([]);
  const [filteredVisitors, setFilteredVisitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVisitor, setSelectedVisitor] = useState(null);
  const [openCameraDialog, setOpenCameraDialog] = useState(false);
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [cameraError, setCameraError] = useState("");
  const [cameraReady, setCameraReady] = useState(false);
  const [initializing, setInitializing] = useState(false);
  const [localData, setLocalData] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [filterAnchorEl, setFilterAnchorEl] = useState(null);
  const [openFilterDialog, setOpenFilterDialog] = useState(false);
  const [filterDate, setFilterDate] = useState("");
  const [filterCompany, setFilterCompany] = useState("");
  const [filterInvitor, setFilterInvitor] = useState("");
  const [activeFilters, setActiveFilters] = useState({ date: "", company: "", invitor: "" });

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const [videoKey, setVideoKey] = useState(0);

  // Load local data on mount
  useEffect(() => {
    const savedData = localStorage.getItem("visitorDashboardData");
    if (savedData) {
      setLocalData(JSON.parse(savedData));
    }
  }, []);

  // Fetch visitors from backend
  useEffect(() => {
    const fetchVisitors = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/visitors");
        const visitorsWithLocalData = res.data.map((v) => ({
          ...v,
          gateInTime: localData[v.id]?.gateInTime || v.gateInTime || null,
          gateOutTime: localData[v.id]?.gateOutTime || v.gateOutTime || null,
          photo: localData[v.id]?.photo || null,
        }));
        setVisitors(visitorsWithLocalData);
        setFilteredVisitors(visitorsWithLocalData);
      } catch (error) {
        console.error("Error fetching visitors:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchVisitors();

    // Refresh data every 3 seconds
    const interval = setInterval(fetchVisitors, 3000);
    return () => clearInterval(interval);
  }, [localData]);

  // Search functionality
  useEffect(() => {
    let filtered = visitors;

    // Apply search query
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (v) =>
          v.name?.toLowerCase().includes(query) ||
          v.company?.toLowerCase().includes(query) ||
          v.purpose?.toLowerCase().includes(query) ||
          v.invitorName?.toLowerCase().includes(query) ||
          v.invitorEmail?.toLowerCase().includes(query) ||
          v.status?.toLowerCase().includes(query)
      );
    }

    // Apply date filter
    if (activeFilters.date) {
      filtered = filtered.filter((v) => {
        const visitorDate = extractDate(v.timestamp);
        return visitorDate === activeFilters.date;
      });
    }

    // Apply company filter
    if (activeFilters.company) {
      filtered = filtered.filter((v) =>
        v.company?.toLowerCase().includes(activeFilters.company.toLowerCase())
      );
    }

    // Apply invitor filter
    if (activeFilters.invitor) {
      filtered = filtered.filter((v) =>
        v.invitorName?.toLowerCase().includes(activeFilters.invitor.toLowerCase())
      );
    }

    setFilteredVisitors(filtered);
  }, [searchQuery, visitors, activeFilters]);

  // Utility functions
  const getStatusColor = (status) => {
    switch (status) {
      case "approved":
        return "success";
      case "declined":
        return "error";
      default:
        return "warning";
    }
  };

  const extractDate = (timestamp) => {
    if (!timestamp) return "-";
    try {
      const date = new Date(timestamp);
      if (isNaN(date.getTime())) return "-";
      return date.toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" });
    } catch (error) {
      return "-";
    }
  };

  const extractTime = (timestamp) => {
    if (!timestamp) return "-";
    try {
      const date = new Date(timestamp);
      if (isNaN(date.getTime())) return "-";
      return date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    } catch (error) {
      return "-";
    }
  };

  // Confirmation dialog handlers
  const handleInTimeClick = (id, name) => {
    setConfirmAction({ type: "IN", id, name });
    setOpenConfirmDialog(true);
  };

  const handleOutTimeClick = (id, name) => {
    setConfirmAction({ type: "OUT", id, name });
    setOpenConfirmDialog(true);
  };

  const handleConfirmClose = () => {
    setOpenConfirmDialog(false);
    setConfirmAction(null);
  };

  const handleConfirmAction = () => {
    if (confirmAction.type === "IN") {
      handleInTime(confirmAction.id);
    } else if (confirmAction.type === "OUT") {
      handleOutTime(confirmAction.id);
    }
    handleConfirmClose();
  };

  const handleInTime = (id) => {
    const time = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    
    // Update local state
    setVisitors((prev) =>
      prev.map((v) => (v.id === id ? { ...v, gateInTime: time } : v))
    );

    // Save to localStorage
    const updatedData = {
      ...localData,
      [id]: {
        ...localData[id],
        gateInTime: time,
      },
    };
    setLocalData(updatedData);
    localStorage.setItem("visitorDashboardData", JSON.stringify(updatedData));
  };

  const handleOutTime = (id) => {
    const time = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    
    // Update local state
    setVisitors((prev) =>
      prev.map((v) => (v.id === id ? { ...v, gateOutTime: time } : v))
    );

    // Save to localStorage
    const updatedData = {
      ...localData,
      [id]: {
        ...localData[id],
        gateOutTime: time,
      },
    };
    setLocalData(updatedData);
    localStorage.setItem("visitorDashboardData", JSON.stringify(updatedData));
  };

  const handleCamera = (visitor) => {
    setSelectedVisitor(visitor);
    setPhoto(localData[visitor.id]?.photo || null);
    setCameraError("");
    setCameraReady(false);
    setInitializing(false);
    setOpenCameraDialog(true);
    
    // Reset video key to ensure fresh video element
    setVideoKey(prev => prev + 1);
  };

  const handlePrint = (visitor) => {
    setSelectedVisitor(visitor);
    handlePrintDialog(visitor);
  };

  const handleCloseCameraDialog = () => {
    stopCamera();
    setPhoto(null);
    setCameraError("");
    setCameraReady(false);
    setOpenCameraDialog(false);
  };

  useEffect(() => {
    if (openCameraDialog && !photo) {
      // Don't auto-start, let user click "Start Camera"
    }
    
    return () => {
      console.log("Cleaning up camera...");
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => {
          track.stop();
        });
        streamRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    };
  }, [openCameraDialog, photo]);

  const startCamera = async () => {
    try {
      console.log("=== Starting Camera ===");
      setInitializing(true);
      setCameraError("");
      setCameraReady(false);

      // Clean up any existing stream
      if (streamRef.current) {
        console.log("Cleaning up existing stream...");
        streamRef.current.getTracks().forEach(track => {
          track.stop();
        });
        streamRef.current = null;
      }

      // Wait a bit for state to update
      await new Promise(resolve => setTimeout(resolve, 100));

      const constraints = {
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: "user"
        },
        audio: false
      };

      console.log("Requesting camera access with constraints:", constraints);
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      console.log("✅ Camera access granted, stream:", stream);
      
      streamRef.current = stream;

      // Force re-render of video element
      setVideoKey(prev => prev + 1);

      // Wait for React to re-render with new video element
      setTimeout(() => {
        console.log("Looking for video element...");
        
        if (videoRef.current) {
          console.log("✅ Video element found, attaching stream...");
          
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            console.log("✅ Video metadata loaded");
            videoRef.current.play()
              .then(() => {
                console.log("✅ Video is playing");
                setCameraReady(true);
                setInitializing(false);
              })
              .catch(playError => {
                console.error("❌ Video play failed:", playError);
                setCameraError(`Video play failed: ${playError.message}`);
                setInitializing(false);
              });
          };

          videoRef.current.onerror = (error) => {
            console.error("❌ Video element error:", error);
            setCameraError("Video element error");
            setInitializing(false);
          };

        } else {
          console.error("❌ Video element not found after re-render");
          setCameraError("Video element not available. Please try again.");
          setInitializing(false);
          
          // Clean up stream since we can't use it
          stream.getTracks().forEach(track => track.stop());
        }
      }, 200);

    } catch (error) {
      console.error("❌ Camera access error:", error);
      setInitializing(false);
      
      let errorMessage = "Camera access failed: ";
      switch (error.name) {
        case 'NotAllowedError':
          errorMessage = "Camera permission denied. Please allow camera access in your browser settings and refresh the page.";
          break;
        case 'NotFoundError':
          errorMessage = "No camera found. Please check if a camera is connected.";
          break;
        case 'NotReadableError':
          errorMessage = "Camera is in use by another application. Please close other apps using the camera.";
          break;
        case 'OverconstrainedError':
          errorMessage = "Camera doesn't support the required settings. Trying different settings...";
          // Try with simpler constraints
          setTimeout(() => startCameraWithSimpleConstraints(), 100);
          return;
        default:
          errorMessage = `Camera error: ${error.message}`;
      }
      
      setCameraError(errorMessage);
    }
  };

  // Add this helper function for fallback constraints
  const startCameraWithSimpleConstraints = async () => {
    try {
      setInitializing(true);
      setCameraError("");
      
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false
      });
      
      streamRef.current = stream;
      setVideoKey(prev => prev + 1);
      
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            videoRef.current.play()
              .then(() => {
                setCameraReady(true);
                setInitializing(false);
              })
              .catch(playError => {
                setCameraError(`Video play failed: ${playError.message}`);
                setInitializing(false);
              });
          };
        }
      }, 200);
      
    } catch (error) {
      setCameraError("Camera failed even with simple constraints. Please check your camera.");
      setInitializing(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        track.stop();
      });
      streamRef.current = null;
    }
    setCameraReady(false);
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const context = canvas.getContext("2d");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL("image/png");
    setPhoto(dataUrl);
    
    // Save photo to localStorage
    const updatedData = {
      ...localData,
      [selectedVisitor.id]: {
        ...localData[selectedVisitor.id],
        photo: dataUrl,
      },
    };
    setLocalData(updatedData);
    localStorage.setItem("visitorDashboardData", JSON.stringify(updatedData));

    // Update visitors state
    setVisitors((prev) =>
      prev.map((v) => (v.id === selectedVisitor.id ? { ...v, photo: dataUrl } : v))
    );

    stopCamera();
  };

  const retakePhoto = () => {
    setPhoto(null);
    startCamera();
  };

  const handlePrintDialog = (visitor) => {
    const visitorPhoto = visitor.photo || localData[visitor.id]?.photo;
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`
      <html>
        <head>
          <title>Visitor Pass</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 30px; }
            h2 { color: #0d47a1; text-align: center; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            td, th { border: 1px solid #ccc; padding: 8px; text-align: left; }
            th { background-color: #0d47a1; color: white; }
            .logo { text-align: center; margin-bottom: 20px; }
            .logo img { height: 80px; }
            .photo { text-align: center; margin-top: 20px; }
            .photo img { height: 180px; border: 2px solid #0d47a1; border-radius: 8px; }
          </style>
        </head>
        <body>
          <div class="logo"><img src="${window.location.origin}/renault-group-logo.png" alt="Logo" /></div>
          <h2>Visitor Pass Details</h2>
          <table>
            <tr><th>Date</th><td>${extractDate(visitor.timestamp)}</td></tr>
            <tr><th>Name</th><td>${visitor.name}</td></tr>
            <tr><th>Company</th><td>${visitor.company}</td></tr>
            <tr><th>Purpose</th><td>${visitor.purpose}</td></tr>
            <tr><th>Invitor Name</th><td>${visitor.invitorName}</td></tr>
            <tr><th>Invitor Email</th><td>${visitor.invitorEmail}</td></tr>
            <tr><th>Expected Time</th><td>${visitor.expectedTime}</td></tr>
            <tr><th>Status</th><td>${visitor.status}</td></tr>
            <tr><th>Approved Time</th><td>${extractTime(visitor.approvedTime) || "Not Approved"}</td></tr>
            <tr><th>Gate In Time</th><td>${visitor.gateInTime || localData[visitor.id]?.gateInTime || "Not Marked"}</td></tr>
            <tr><th>Gate Out Time</th><td>${visitor.gateOutTime || localData[visitor.id]?.gateOutTime || "Not Marked"}</td></tr>
          </table>
          <div class="photo">
            <h3>Visitor Photo</h3>
            ${
              visitorPhoto
                ? `<img src="${visitorPhoto}" alt="Captured Photo" />`
                : "<p>No photo captured</p>"
            }
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const truncateText = (text, maxLength) => {
    if (!text) return "-";
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  // Filter handlers
  const handleFilterClick = (event) => {
    setFilterAnchorEl(event.currentTarget);
  };

  const handleFilterClose = () => {
    setFilterAnchorEl(null);
  };

  const handleOpenFilterDialog = () => {
    setFilterDate(activeFilters.date);
    setFilterCompany(activeFilters.company);
    setFilterInvitor(activeFilters.invitor);
    setOpenFilterDialog(true);
    handleFilterClose();
  };

  const handleCloseFilterDialog = () => {
    setOpenFilterDialog(false);
  };

  const handleApplyFilters = () => {
    setActiveFilters({
      date: filterDate,
      company: filterCompany,
      invitor: filterInvitor,
    });
    setOpenFilterDialog(false);
  };

  const handleClearFilters = () => {
    setFilterDate("");
    setFilterCompany("");
    setFilterInvitor("");
    setActiveFilters({ date: "", company: "", invitor: "" });
    setOpenFilterDialog(false);
  };

  // Get unique companies and invitors for suggestions
  const uniqueCompanies = [...new Set(visitors.map((v) => v.company).filter(Boolean))];
  const uniqueInvitors = [...new Set(visitors.map((v) => v.invitorName).filter(Boolean))];

  // Download as Excel
  const handleDownloadExcel = () => {
    handleFilterClose();
    
    // Create CSV content
    const headers = [
      "S.No",
      "Timestamp",
      "Date",
      "Name",
      "Company",
      "Purpose",
      "Invitor Name",
      "Invitor Email",
      "Expected Time",
      "Accompany People",
      "Gadgets to Bring",
      "Status",
      "Approved Time",
      "Gate In Time",
      "Gate Out Time",
    ];

    const csvRows = [headers.join(",")];

    filteredVisitors.forEach((v, index) => {
      const row = [
        index + 1,
        extractTime(v.timestamp),
        extractDate(v.timestamp),
        `"${v.name || ""}"`,
        `"${v.company || ""}"`,
        `"${(v.purpose || "").replace(/"/g, '""')}"`,
        `"${v.invitorName || ""}"`,
        `"${v.invitorEmail || ""}"`,
        v.expectedTime || "",
        v.withPeople === "yes" ? (v.peopleNames || "Yes") : "No",
        Array.isArray(v.gadgets) && v.gadgets.length > 0 ? `"${v.gadgets.join(", ")}"` : "-",
        v.status.toUpperCase(),
        v.approvedTime ? extractTime(v.approvedTime) : "-",
        v.gateInTime || localData[v.id]?.gateInTime || "Not Marked",
        v.gateOutTime || localData[v.id]?.gateOutTime || "Not Marked",
      ];
      csvRows.push(row.join(","));
    });

    const csvContent = csvRows.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `visitors_data_${new Date().toISOString().split("T")[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Box sx={{ backgroundColor: "#f4f6f8", minHeight: "100vh" }}>
      {/* Header */}
      <Header>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Box sx={{ width: 90, height: 90, backgroundColor: "#1976d2", borderRadius: 2, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Typography sx={{ color: "white", fontWeight: "bold", fontSize: "20px" }}>LOGO</Typography>
          </Box>
          <Typography variant="h4" sx={{ fontWeight: "bold" }}>
            Visitor Management Dashboard
          </Typography>
        </Box>
      </Header>

      {/* Table Section */}
      <Box sx={{ padding: "30px" }}>
        {/* Title and Search Bar */}
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
          <Typography variant="h5" sx={{ fontWeight: "600" }}>
            Visitor Status Overview
          </Typography>
          
          <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
            <TextField
              placeholder="Search visitors..."
              variant="outlined"
              size="small"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              sx={{
                width: "350px",
                backgroundColor: "white",
                borderRadius: "8px",
                "& .MuiOutlinedInput-root": {
                  "& fieldset": {
                    borderColor: "#1976d2",
                  },
                  "&:hover fieldset": {
                    borderColor: "#0d47a1",
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: "#0d47a1",
                  },
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />

            <Button
              variant="contained"
              onClick={handleFilterClick}
              sx={{
                minWidth: "120px",
                height: "40px",
                backgroundColor: "#1976d2",
                color: "white",
                display: "flex",
                gap: 1,
                "&:hover": {
                  backgroundColor: "#0d47a1",
                },
              }}
            >
              <FilterIcon />
              Filter
              {(activeFilters.date || activeFilters.company || activeFilters.invitor) && (
                <Chip
                  label="●"
                  size="small"
                  sx={{
                    height: "18px",
                    minWidth: "18px",
                    backgroundColor: "#ff9800",
                    color: "white",
                    fontSize: "10px",
                    ml: 0.5,
                  }}
                />
              )}
            </Button>

            <Menu
              anchorEl={filterAnchorEl}
              open={Boolean(filterAnchorEl)}
              onClose={handleFilterClose}
              anchorOrigin={{
                vertical: "bottom",
                horizontal: "right",
              }}
              transformOrigin={{
                vertical: "top",
                horizontal: "right",
              }}
            >
              <MenuItem onClick={handleOpenFilterDialog}>
                <FilterIcon />
                <Typography sx={{ ml: 1 }}>Apply Filters</Typography>
              </MenuItem>
              <Divider />
              <MenuItem onClick={handleDownloadExcel}>
                <DownloadIcon />
                <Typography sx={{ ml: 1 }}>Download Excel</Typography>
              </MenuItem>
            </Menu>
          </Box>
        </Box>

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", mt: 5 }}>
            <CircularProgress />
          </Box>
        ) : (
          <TableContainer 
            component={Paper} 
            elevation={3} 
            sx={{ 
              overflowX: "auto",
              borderRadius: "8px",
              border: "1px solid #e0e0e0"
            }}
          >
            <Table sx={{ minWidth: 1800 }}>
              <TableHead sx={{ backgroundColor: "#1976d2" }}>
                <TableRow>
                  <StyledHeaderCell sx={{ minWidth: "60px" }}>S.No</StyledHeaderCell>
                  <StyledHeaderCell sx={{ minWidth: "110px" }}>Timestamp</StyledHeaderCell>
                  <StyledHeaderCell sx={{ minWidth: "110px" }}>Date</StyledHeaderCell>
                  <StyledHeaderCell sx={{ minWidth: "140px" }}>Name</StyledHeaderCell>
                  <StyledHeaderCell sx={{ minWidth: "140px" }}>Company</StyledHeaderCell>
                  <StyledHeaderCell sx={{ minWidth: "180px" }}>Purpose</StyledHeaderCell>
                  <StyledHeaderCell sx={{ minWidth: "140px" }}>Invitor Name</StyledHeaderCell>
                  <StyledHeaderCell sx={{ minWidth: "200px" }}>Invitor Email</StyledHeaderCell>
                  <StyledHeaderCell sx={{ minWidth: "120px" }}>Expected Time</StyledHeaderCell>
                  <StyledHeaderCell sx={{ minWidth: "140px" }}>Accompany People</StyledHeaderCell>
                  <StyledHeaderCell sx={{ minWidth: "140px" }}>Gadgets to Bring</StyledHeaderCell>
                  <StyledHeaderCell sx={{ minWidth: "110px" }}>Status</StyledHeaderCell>
                  <StyledHeaderCell sx={{ minWidth: "130px" }}>Approved Time</StyledHeaderCell>
                  <StyledHeaderCell sx={{ minWidth: "130px" }}>Gate In Time</StyledHeaderCell>
                  <StyledHeaderCell sx={{ minWidth: "130px" }}>Gate Out Time</StyledHeaderCell>
                  <StyledHeaderCell sx={{ minWidth: "130px" }}>Take Photo</StyledHeaderCell>
                  <StyledHeaderCell sx={{ minWidth: "100px" }}>Print</StyledHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredVisitors.length > 0 ? (
                  filteredVisitors.map((v, index) => (
                    <TableRow 
                      key={v.id}
                      sx={{
                        "&:hover": {
                          backgroundColor: "#f5f5f5",
                        },
                        "&:nth-of-type(even)": {
                          backgroundColor: "#fafafa",
                        },
                      }}
                    >
                      <StyledTableCell sx={{ fontWeight: "600", textAlign: "center" }}>
                        {index + 1}
                      </StyledTableCell>
                      <StyledTableCell>{extractTime(v.timestamp)}</StyledTableCell>
                      <StyledTableCell>{extractDate(v.timestamp)}</StyledTableCell>
                      <StyledTableCell sx={{ fontWeight: "500" }}>{v.name}</StyledTableCell>
                      <StyledTableCell>{v.company}</StyledTableCell>
                      <StyledTableCell>
                        <Box 
                          sx={{ 
                            maxWidth: "180px", 
                            whiteSpace: "normal", 
                            wordWrap: "break-word",
                            lineHeight: "1.5"
                          }}
                        >
                          {truncateText(v.purpose, 50)}
                        </Box>
                      </StyledTableCell>
                      <StyledTableCell>{v.invitorName}</StyledTableCell>
                      <StyledTableCell>{v.invitorEmail}</StyledTableCell>
                      <StyledTableCell>{v.expectedTime}</StyledTableCell>
                      <StyledTableCell>
                        {v.withPeople === "yes" ? v.peopleNames || "Yes" : "No"}
                      </StyledTableCell>
                      <StyledTableCell>
                        {Array.isArray(v.gadgets) && v.gadgets.length > 0 
                          ? truncateText(v.gadgets.join(", "), 30)
                          : "-"}
                      </StyledTableCell>
                      <StyledTableCell>
                        <Chip
                          label={v.status.toUpperCase()}
                          color={getStatusColor(v.status)}
                          variant="outlined"
                          size="small"
                          sx={{ fontWeight: "600" }}
                        />
                      </StyledTableCell>
                      <StyledTableCell>
                        {v.approvedTime ? extractTime(v.approvedTime) : "-"}
                      </StyledTableCell>
                      <StyledTableCell>
                        {v.gateInTime ? (
                          <Box sx={{ fontWeight: "500", color: "#2e7d32" }}>
                            {v.gateInTime}
                          </Box>
                        ) : (
                          <Button
                            variant="contained"
                            size="small"
                            onClick={() => handleInTimeClick(v.id, v.name)}
                            sx={{ minWidth: "70px", color: "white" }}
                          >
                            IN
                          </Button>
                        )}
                      </StyledTableCell>
                      <StyledTableCell>
                        {v.gateOutTime ? (
                          <Box sx={{ fontWeight: "500", color: "#d32f2f" }}>
                            {v.gateOutTime}
                          </Box>
                        ) : (
                          <Button
                            variant="contained"
                            color="error"
                            size="small"
                            onClick={() => handleOutTimeClick(v.id, v.name)}
                            sx={{ minWidth: "70px", color: "white" }}
                          >
                            OUT
                          </Button>
                        )}
                      </StyledTableCell>
                      <StyledTableCell>
                        <Button
                          variant="contained"
                          color="primary"
                          size="small"
                          onClick={() => handleCamera(v)}
                          sx={{ minWidth: "100px", color: "white" }}
                        >
                          {v.photo ? "VIEW/RETAKE" : "CAMERA"}
                        </Button>
                      </StyledTableCell>
                      <StyledTableCell>
                        <Button
                          variant="contained"
                          color="primary"
                          size="small"
                          onClick={() => handlePrint(v)}
                          sx={{ minWidth: "70px", color: "white" }}
                        >
                          PRINT
                        </Button>
                      </StyledTableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <StyledTableCell colSpan={17} align="center" sx={{ py: 5 }}>
                      <Typography variant="h6" color="textSecondary">
                        {searchQuery ? "No visitors found matching your search" : "No visitors found"}
                      </Typography>
                    </StyledTableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>

      {/* Confirmation Dialog for Gate In/Out */}
      <Dialog open={openConfirmDialog} onClose={handleConfirmClose} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: "bold", color: "#0d47a1", textAlign: "center" }}>
          Confirm Gate {confirmAction?.type}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ textAlign: "center", py: 2 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Are you sure you want to mark Gate {confirmAction?.type} for:
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: "bold", color: "#1976d2", mb: 1 }}>
              {confirmAction?.name}
            </Typography>
            <Typography variant="body2" color="textSecondary">
              This action will record the current time.
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ justifyContent: "center", pb: 3, gap: 2 }}>
          <Button 
            onClick={handleConfirmClose} 
            variant="outlined" 
            size="large"
            sx={{ 
              minWidth: "120px",
              color: "#1976d2",
              borderColor: "#1976d2",
              "&:hover": {
                borderColor: "#0d47a1",
                backgroundColor: "rgba(25, 118, 210, 0.04)"
              }
            }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleConfirmAction} 
            variant="contained" 
            color={confirmAction?.type === "IN" ? "primary" : "error"}
            size="large"
            sx={{ minWidth: "120px", color: "white" }}
          >
            Confirm {confirmAction?.type}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Filter Dialog */}
      <Dialog open={openFilterDialog} onClose={handleCloseFilterDialog} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: "bold", color: "#0d47a1", textAlign: "center", pb: 1 }}>
          Filter Visitors
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
            <Box>
              <Typography sx={{ mb: 1, fontWeight: 500, color: "#333", fontSize: "14px" }}>
                Filter by Date
              </Typography>
              <TextField
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                fullWidth
                InputLabelProps={{
                  shrink: true,
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    backgroundColor: "#f9f9f9",
                    "& fieldset": {
                      borderColor: "#d0d0d0",
                    },
                    "&:hover fieldset": {
                      borderColor: "#1976d2",
                    },
                    "&.Mui-focused fieldset": {
                      borderColor: "#1976d2",
                    },
                  },
                }}
              />
              <Typography sx={{ mt: 0.5, fontSize: "12px", color: "#666" }}>
                Select a date to filter visitors
              </Typography>
            </Box>

            <Box>
              <Typography sx={{ mb: 1, fontWeight: 500, color: "#333", fontSize: "14px" }}>
                Filter by Company
              </Typography>
              <TextField
                value={filterCompany}
                onChange={(e) => setFilterCompany(e.target.value)}
                fullWidth
                placeholder="Enter company name"
                sx={{
                  "& .MuiOutlinedInput-root": {
                    backgroundColor: "#f9f9f9",
                    "& fieldset": {
                      borderColor: "#d0d0d0",
                    },
                    "&:hover fieldset": {
                      borderColor: "#1976d2",
                    },
                    "&.Mui-focused fieldset": {
                      borderColor: "#1976d2",
                    },
                  },
                }}
              />
              <Typography sx={{ mt: 0.5, fontSize: "12px", color: "#666" }}>
                Type to filter by company name
              </Typography>
            </Box>

            <Box>
              <Typography sx={{ mb: 1, fontWeight: 500, color: "#333", fontSize: "14px" }}>
                Filter by Invitor Name
              </Typography>
              <TextField
                value={filterInvitor}
                onChange={(e) => setFilterInvitor(e.target.value)}
                fullWidth
                placeholder="Enter invitor name"
                sx={{
                  "& .MuiOutlinedInput-root": {
                    backgroundColor: "#f9f9f9",
                    "& fieldset": {
                      borderColor: "#d0d0d0",
                    },
                    "&:hover fieldset": {
                      borderColor: "#1976d2",
                    },
                    "&.Mui-focused fieldset": {
                      borderColor: "#1976d2",
                    },
                  },
                }}
              />
              <Typography sx={{ mt: 0.5, fontSize: "12px", color: "#666" }}>
                Type to filter by invitor name
              </Typography>
            </Box>

            {(activeFilters.date || activeFilters.company || activeFilters.invitor) && (
              <Alert 
                severity="info" 
                sx={{ 
                  backgroundColor: "#e3f2fd",
                  border: "1px solid #90caf9",
                  "& .MuiAlert-icon": {
                    color: "#1976d2"
                  }
                }}
              >
                <Typography variant="body2" sx={{ fontWeight: "bold", mb: 1, color: "#0d47a1" }}>
                  Active Filters:
                </Typography>
                {activeFilters.date && (
                  <Typography variant="body2" sx={{ color: "#555", mb: 0.5 }}>
                    • Date: <strong>{activeFilters.date}</strong>
                  </Typography>
                )}
                {activeFilters.company && (
                  <Typography variant="body2" sx={{ color: "#555", mb: 0.5 }}>
                    • Company: <strong>{activeFilters.company}</strong>
                  </Typography>
                )}
                {activeFilters.invitor && (
                  <Typography variant="body2" sx={{ color: "#555" }}>
                    • Invitor: <strong>{activeFilters.invitor}</strong>
                  </Typography>
                )}
              </Alert>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ justifyContent: "space-between", px: 3, pb: 3, pt: 2 }}>
          <Button
            onClick={handleClearFilters}
            variant="outlined"
            sx={{
              minWidth: "120px",
              color: "#d32f2f",
              borderColor: "#d32f2f",
              fontWeight: 600,
              "&:hover": {
                borderColor: "#b71c1c",
                backgroundColor: "#ffebee",
              },
            }}
          >
            CLEAR ALL
          </Button>
          <Box sx={{ display: "flex", gap: 1.5 }}>
            <Button
              onClick={handleCloseFilterDialog}
              variant="outlined"
              sx={{
                minWidth: "100px",
                color: "#1976d2",
                borderColor: "#1976d2",
                fontWeight: 600,
                "&:hover": {
                  borderColor: "#0d47a1",
                  backgroundColor: "rgba(25, 118, 210, 0.04)",
                },
              }}
            >
              CANCEL
            </Button>
            <Button
              onClick={handleApplyFilters}
              variant="contained"
              sx={{
                minWidth: "100px",
                backgroundColor: "#1976d2",
                color: "white",
                fontWeight: 600,
                "&:hover": {
                  backgroundColor: "#0d47a1",
                },
              }}
            >
              APPLY
            </Button>
          </Box>
        </DialogActions>
      </Dialog>

      {/* Camera Dialog */}
      <Dialog open={openCameraDialog} onClose={handleCloseCameraDialog} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: "bold", textAlign: "center", color: "#0d47a1" }}>
          Visitor Photo Capture
        </DialogTitle>
        <DialogContent dividers>
          {cameraError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {cameraError}
              <Box sx={{ mt: 1 }}>
                <Button 
                  variant="outlined" 
                  size="small" 
                  onClick={startCamera}
                  sx={{ mr: 1 }}
                >
                  Retry
                </Button>
                <Button 
                  variant="outlined" 
                  size="small" 
                  onClick={() => setCameraError("")}
                >
                  Dismiss
                </Button>
              </Box>
            </Alert>
          )}

          {selectedVisitor && (
            <Box>
              <Typography sx={{ mb: 1, fontSize: "16px" }}>
                <strong>Name:</strong> {selectedVisitor.name}
              </Typography>
              <Typography sx={{ fontSize: "16px" }}>
                <strong>Company:</strong> {selectedVisitor.company}
              </Typography>

              <Box sx={{ textAlign: "center", mt: 3, minHeight: '400px' }}>
                {photo ? (
                  <Box>
                    <img
                      src={photo}
                      alt="Captured"
                      style={{
                        width: "100%",
                        maxWidth: "500px",
                        height: "auto",
                        maxHeight: "400px",
                        borderRadius: "8px",
                        border: "2px solid #1976d2",
                      }}
                    />
                    <Box sx={{ mt: 2 }}>
                      <Button variant="outlined" onClick={retakePhoto}>
                        Retake Photo
                      </Button>
                    </Box>
                  </Box>
                ) : (
                  <Box>
                    <Box
                      sx={{
                        width: "100%",
                        height: "400px",
                        backgroundColor: "#000",
                        borderRadius: "10px",
                        overflow: "hidden",
                        position: "relative",
                        border: "2px solid #1976d2",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                      }}
                    >
                      <video
                        key={`video-${videoKey}`}
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          display: cameraReady ? 'block' : 'none'
                        }}
                      />
                      
                      {initializing && (
                        <Box sx={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: 'white' }}>
                          <CircularProgress sx={{ mb: 2, color: 'white' }} />
                          <Typography>Initializing camera...</Typography>
                        </Box>
                      )}
                      
                      {!cameraReady && !initializing && (
                        <Box sx={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: 'white' }}>
                          <Typography variant="h6" sx={{ mb: 2 }}>Camera Preview</Typography>
                          <Typography sx={{ mb: 2 }}>Click "Start Camera" to begin</Typography>
                        </Box>
                      )}
                    </Box>

                    <canvas 
                      ref={canvasRef} 
                      style={{ display: "none" }} 
                    />
                    
                    <Box sx={{ mt: 2 }}>
                      {!cameraReady && !initializing ? (
                        <Button variant="contained" color="primary" onClick={startCamera} size="large" sx={{ color: "white" }}>
                          Start Camera
                        </Button>
                      ) : cameraReady ? (
                        <Button variant="contained" color="success" onClick={capturePhoto} size="large" sx={{ color: "white" }}>
                          Capture Photo
                        </Button>
                      ) : null}
                    </Box>
                  </Box>
                )}
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ justifyContent: "center", px: 3, pb: 2 }}>
          <Button onClick={handleCloseCameraDialog} variant="outlined" size="large">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}