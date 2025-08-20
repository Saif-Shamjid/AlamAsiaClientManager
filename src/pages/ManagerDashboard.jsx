import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import api from "../services/api";
import { io } from "socket.io-client";

// Import tab components
import CreateCheckPostTab from "../components/dashboard/CreateCheckPostTab";
import ViewCheckPostsTab from "../components/dashboard/ViewCheckPostsTab";
import MyRequestsTab from "../components/dashboard/MyRequestsTab";

const ManagerDashboard = () => {
  const { user, token } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState("create");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Data states
  const [checkPostMen, setCheckPostMen] = useState([]);

  // Updated state for paginated requests
  const [requestsData, setRequestsData] = useState({
    requests: [],
    pagination: {
      currentPage: 1,
      totalPages: 1,
      totalCount: 0,
      hasNextPage: false,
      hasPrevPage: false,
      limit: 10,
    },
  });

  // Socket connection
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (user && token) {
      // Initialize socket connection
      const newSocket = io("http://31.97.70.167:3000", {
        auth: { token },
      });
      setSocket(newSocket);

      // Fetch initial data
      fetchCheckPostMen();
      fetchMyRequests(1);

      // Clean up on unmount
      return () => newSocket.close();
    }
  }, [user, token]);

  useEffect(() => {
    if (socket) {
      const handleSocketEvent = () => {
        // Refetch all relevant data when any update comes
        fetchCheckPostMen();
        fetchMyRequests(requestsData.pagination.currentPage);
      };

      // Listen to all relevant events
      socket.on("request_update", handleSocketEvent);
      socket.on("request_approved", handleSocketEvent);
      socket.on("request_rejected", handleSocketEvent);

      return () => {
        socket.off("request_update", handleSocketEvent);
        socket.off("request_approved", handleSocketEvent);
        socket.off("request_rejected", handleSocketEvent);
      };
    }
  }, [socket, requestsData.pagination.currentPage]);

  const fetchCheckPostMen = async () => {
    try {
      setLoading(true);
      const response = await api.get("/checkpost");
      setCheckPostMen(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch checkpost men");
    } finally {
      setLoading(false);
    }
  };

  const fetchMyRequests = async (page = 1) => {
    try {
      setLoading(true);
      const response = await api.get(
        `/request/my-requests?page=${page}&limit=${10}`
      );

      // Handle both response formats (with pagination object or just array)
      if (response.data.pagination) {
        // New format with pagination metadata
        setRequestsData({
          requests: response.data.requests,
          pagination: response.data.pagination,
        });
      } else {
        // Old format - just an array of requests
        setRequestsData({
          requests: response.data,
          pagination: {
            currentPage: 1,
            totalPages: 1,
            totalCount: response.data.length,
            hasNextPage: false,
            hasPrevPage: false,
            limit: 10,
          },
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch your requests");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRequest = async (requestData) => {
    try {
      setError("");
      const response = await api.post("/request", requestData);

      setSuccess("Request submitted successfully!");
      setTimeout(() => setSuccess(""), 3000);

      // Refresh the requests list to show the new request
      fetchMyRequests(requestsData.pagination.currentPage);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit request");
      return false;
    }
  };

  const handleDeleteRequest = async (checkPostId) => {
    try {
      const response = await api.post("/request", {
        requestType: "CHECKPOST_DELETE",
        payload: { id: checkPostId },
      });

      setSuccess("Deletion request submitted successfully!");
      setTimeout(() => setSuccess(""), 3000);

      // Refresh the requests list to show the new request
      fetchMyRequests(requestsData.pagination.currentPage);
      return true;
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to submit deletion request"
      );
      return false;
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setIsMobileSidebarOpen(false);
  };

  // Mobile sidebar component
  const MobileSidebar = () => (
    <div className="lg:hidden">
      {/* Mobile sidebar backdrop with fade animation */}
      <div
        className={`fixed inset-0 bg-black z-40 transition-opacity duration-300 ease-in-out ${
          isMobileSidebarOpen
            ? "opacity-50 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setIsMobileSidebarOpen(false)}
      ></div>

      {/* Mobile sidebar with smoother slide animation */}
      <div
        className={`fixed top-0 left-0 h-full w-72 bg-white shadow-xl z-50 transition-all duration-300 ease-out ${
          isMobileSidebarOpen
            ? "translate-x-0 opacity-100"
            : "-translate-x-full opacity-0"
        }`}
      >
        <div className="p-5 border-b border-gray-200 bg-indigo-50">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-indigo-800">
              Navigation
            </h2>
            <button
              onClick={() => setIsMobileSidebarOpen(false)}
              className="p-1 rounded-full text-indigo-600 hover:bg-indigo-100 transition-colors duration-200"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
          <p className="text-sm text-indigo-500 mt-1">
            Welcome, {user?.username}
          </p>
        </div>

        <nav className="p-4 space-y-2">
          <button
            className={`w-full text-left py-4 px-4 rounded-xl transition-all duration-300 flex items-center group ${
              activeTab === "create"
                ? "bg-indigo-100 text-indigo-700 shadow-sm"
                : "text-gray-600 hover:bg-indigo-50 hover:text-indigo-600"
            }`}
            onClick={() => handleTabChange("create")}
          >
            <div
              className={`p-2 rounded-lg mr-3 transition-colors duration-300 ${
                activeTab === "create"
                  ? "bg-indigo-200 text-indigo-700"
                  : "bg-gray-100 text-gray-500 group-hover:bg-indigo-100 group-hover:text-indigo-600"
              }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <span className="font-medium">Create CheckPost</span>
          </button>

          <button
            className={`w-full text-left py-4 px-4 rounded-xl transition-all duration-300 flex items-center group ${
              activeTab === "view"
                ? "bg-indigo-100 text-indigo-700 shadow-sm"
                : "text-gray-600 hover:bg-indigo-50 hover:text-indigo-600"
            }`}
            onClick={() => handleTabChange("view")}
          >
            <div
              className={`p-2 rounded-lg mr-3 transition-colors duration-300 ${
                activeTab === "view"
                  ? "bg-indigo-200 text-indigo-700"
                  : "bg-gray-100 text-gray-500 group-hover:bg-indigo-100 group-hover:text-indigo-600"
              }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                <path
                  fillRule="evenodd"
                  d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <span className="font-medium">View CheckPosts</span>
          </button>

          <button
            className={`w-full text-left py-4 px-4 rounded-xl transition-all duration-300 flex items-center group ${
              activeTab === "requests"
                ? "bg-indigo-100 text-indigo-700 shadow-sm"
                : "text-gray-600 hover:bg-indigo-50 hover:text-indigo-600"
            }`}
            onClick={() => handleTabChange("requests")}
          >
            <div
              className={`p-2 rounded-lg mr-3 transition-colors duration-300 ${
                activeTab === "requests"
                  ? "bg-indigo-200 text-indigo-700"
                  : "bg-gray-100 text-gray-500 group-hover:bg-indigo-100 group-hover:text-indigo-600"
              }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <span className="font-medium">My Requests</span>
          </button>
        </nav>

        <div className="absolute bottom-0 w-full p-4 border-t border-gray-200">
          <p className="text-xs text-center text-gray-500">
            Manager Dashboard v1.0
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Mobile Sidebar */}
        <MobileSidebar />

        {/* Header with mobile menu button */}
        <div className="text-center mb-10 relative">
          <button
            className="lg:hidden absolute left-0 top-0 p-3 rounded-xl text-indigo-700 hover:bg-indigo-100 focus:outline-none transition-colors duration-300"
            onClick={() => setIsMobileSidebarOpen(true)}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>

          <h1 className="text-4xl font-bold text-indigo-900 mb-3 lg:pl-0 pl-12">
            Manager Dashboard
          </h1>
          <p className="text-lg text-indigo-600">
            Welcome back,{" "}
            <span className="font-semibold">{user?.username}</span>
          </p>
        </div>

        {/* Alert Messages */}
        {error && (
          <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg animate-fade-in">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-red-500"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        {success && (
          <div className="mb-6 bg-green-50 border-l-4 border-green-500 p-4 rounded-r-lg animate-fade-in">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-green-500"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-green-700">{success}</p>
              </div>
            </div>
          </div>
        )}

        {/* Tabs Navigation - Hidden on mobile, shown on desktop */}
        <div className="hidden lg:block bg-white rounded-xl shadow-md mb-8 overflow-hidden">
          <div className="flex border-b border-gray-200">
            <button
              className={`flex-1 py-4 px-6 text-center font-medium transition-all duration-300 ${
                activeTab === "create"
                  ? "text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50"
                  : "text-gray-500 hover:text-indigo-500 hover:bg-gray-50"
              }`}
              onClick={() => setActiveTab("create")}
            >
              <div className="flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-2"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z"
                    clipRule="evenodd"
                  />
                </svg>
                Create CheckPost
              </div>
            </button>

            <button
              className={`flex-1 py-4 px-6 text-center font-medium transition-all duration-300 ${
                activeTab === "view"
                  ? "text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50"
                  : "text-gray-500 hover:text-indigo-500 hover:bg-gray-50"
              }`}
              onClick={() => setActiveTab("view")}
            >
              <div className="flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-2"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                  <path
                    fillRule="evenodd"
                    d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z"
                    clipRule="evenodd"
                  />
                </svg>
                View CheckPosts
              </div>
            </button>

            <button
              className={`flex-1 py-4 px-6 text-center font-medium transition-all duration-300 ${
                activeTab === "requests"
                  ? "text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50"
                  : "text-gray-500 hover:text-indigo-500 hover:bg-gray-50"
              }`}
              onClick={() => setActiveTab("requests")}
            >
              <div className="flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-2"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                    clipRule="evenodd"
                  />
                </svg>
                My Requests
              </div>
            </button>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
          </div>
        )}

        {/* Tab Content */}
        {!loading && (
          <div className="bg-white rounded-xl shadow-md p-6 transition-all duration-300">
            {activeTab === "create" && (
              <CreateCheckPostTab
                onSubmit={handleCreateRequest}
                checkPostMenCount={checkPostMen.length}
              />
            )}

            {activeTab === "view" && (
              <ViewCheckPostsTab
                checkPostMen={checkPostMen}
                onDeleteRequest={handleDeleteRequest}
                loading={loading}
              />
            )}

            {activeTab === "requests" && (
              <MyRequestsTab
                requestsData={requestsData}
                fetchMyRequests={fetchMyRequests}
                loading={loading}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManagerDashboard;
