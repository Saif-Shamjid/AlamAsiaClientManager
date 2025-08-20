import { useState } from "react";
import {
  FaClock,
  FaCheckCircle,
  FaTimesCircle,
  FaFileAlt,
  FaChevronLeft,
  FaChevronRight,
  FaPlus,
  FaTrash,
  FaUser,
  FaMapMarkerAlt,
  FaSync,
} from "react-icons/fa";

const MyRequestsTab = ({ requestsData, fetchMyRequests, loading }) => {
  const { requests, pagination } = requestsData;
  const {
    currentPage,
    totalPages,
    totalCount,
    hasNextPage,
    hasPrevPage,
    limit,
  } = pagination;
  const [localLoading, setLocalLoading] = useState(false);

  const handlePageChange = async (newPage) => {
    if (newPage >= 1 && newPage <= totalPages && newPage !== currentPage) {
      setLocalLoading(true);
      await fetchMyRequests(newPage);
      setLocalLoading(false);
    }
  };

  const refreshData = async () => {
    setLocalLoading(true);
    await fetchMyRequests(currentPage);
    setLocalLoading(false);
  };

  const renderRequestStatus = (status) => {
    switch (status) {
      case "PENDING":
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
            <FaClock className="h-3 w-3 mr-1" />
            Pending Review
          </span>
        );
      case "APPROVED":
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
            <FaCheckCircle className="h-3 w-3 mr-1" />
            Approved
          </span>
        );
      case "REJECTED":
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
            <FaTimesCircle className="h-3 w-3 mr-1" />
            Rejected
          </span>
        );
      default:
        return status;
    }
  };

  const getRequestTypeLabel = (type) => {
    return type === "CHECKPOST_CREATE"
      ? "Create CheckPost"
      : "Delete CheckPost";
  };

  const getRequestIcon = (type) => {
    return type === "CHECKPOST_CREATE" ? (
      <div className="p-2 rounded-lg bg-indigo-100 text-indigo-600 mr-3">
        <FaPlus className="h-4 w-4" />
      </div>
    ) : (
      <div className="p-2 rounded-lg bg-red-100 text-red-600 mr-3">
        <FaTrash className="h-4 w-4" />
      </div>
    );
  };

  const getRequestDetails = (request) => {
    if (request.status === "REJECTED") {
      return "Request was rejected by administrator";
    } else if (request.status === "APPROVED") {
      return "Request was approved and processed";
    } else if (request.requestType === "CHECKPOST_CREATE") {
      return (
        <div className="space-y-1">
          <div className="flex items-center">
            <FaUser className="text-indigo-400 mr-2 text-xs" />
            <span className="text-sm">
              Username: {request.payload.username}
            </span>
          </div>
          <div className="flex items-center">
            <FaMapMarkerAlt className="text-indigo-400 mr-2 text-xs" />
            <span className="text-sm">
              Location: {request.payload.checkPostLocation}
            </span>
          </div>
        </div>
      );
    } else {
      return `Delete checkpost with ID: ${request.payload.id}`;
    }
  };

  const isLoading = loading || localLoading;

  if (isLoading && requests.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-indigo-600 mb-4"></div>
        <p className="text-indigo-700 font-medium">Loading your requests...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-indigo-100 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center">
            <div className="bg-indigo-600 p-3 rounded-lg mr-4">
              <FaFileAlt className="text-white text-2xl" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-indigo-900">
                My Requests
              </h2>
              <p className="text-indigo-600">
                Track your checkpost management requests
              </p>
            </div>
          </div>
          <button
            onClick={refreshData}
            disabled={isLoading}
            className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
          >
            <FaSync className={`mr-2 ${isLoading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {requests.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
            <div className="mx-auto w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center mb-6">
              <FaFileAlt className="text-indigo-400 text-4xl" />
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              No Requests Yet
            </h3>
            <p className="text-gray-500 mb-6">
              You haven't made any checkpost requests yet.
            </p>
          </div>
        ) : (
          <>
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-xl shadow-md p-5 border-l-4 border-indigo-500">
                <div className="flex items-center">
                  <div className="bg-indigo-100 p-3 rounded-lg mr-4">
                    <FaFileAlt className="text-indigo-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Total Requests</p>
                    <p className="text-2xl font-bold text-indigo-800">
                      {totalCount}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-md p-5 border-l-4 border-yellow-500">
                <div className="flex items-center">
                  <div className="bg-yellow-100 p-3 rounded-lg mr-4">
                    <FaClock className="text-yellow-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Pending</p>
                    <p className="text-2xl font-bold text-yellow-800">
                      {requests.filter((r) => r.status === "PENDING").length}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-md p-5 border-l-4 border-green-500">
                <div className="flex items-center">
                  <div className="bg-green-100 p-3 rounded-lg mr-4">
                    <FaCheckCircle className="text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Approved</p>
                    <p className="text-2xl font-bold text-green-800">
                      {requests.filter((r) => r.status === "APPROVED").length}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Requests Table/Cards */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-800">
                  Request History
                </h3>
                <span className="text-sm text-gray-500">
                  Page {currentPage} of {totalPages} • {requests.length}{" "}
                  requests shown
                </span>
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Request Type
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Details
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Status
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Date Submitted
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {requests.map((request) => (
                      <tr
                        key={request._id}
                        className="hover:bg-indigo-50 transition-colors duration-150"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            {getRequestIcon(request.requestType)}
                            <div className="text-sm font-medium text-gray-900">
                              {getRequestTypeLabel(request.requestType)}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600 max-w-md">
                          {getRequestDetails(request)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {renderRequestStatus(request.status)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(request.createdAt).toLocaleDateString()}
                          <div className="text-xs text-gray-400">
                            {new Date(request.createdAt).toLocaleTimeString()}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card View */}
              <div className="md:hidden">
                {requests.map((request) => (
                  <div
                    key={request._id}
                    className="border-b border-gray-200 p-4 hover:bg-indigo-50 transition-colors duration-150"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center">
                        {getRequestIcon(request.requestType)}
                        <div>
                          <div className="font-medium text-gray-900">
                            {getRequestTypeLabel(request.requestType)}
                          </div>
                          <div className="text-xs text-gray-500">
                            {new Date(request.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      {renderRequestStatus(request.status)}
                    </div>
                    <div className="mt-2 text-sm text-gray-600">
                      {getRequestDetails(request)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="bg-white rounded-lg shadow-md px-6 py-4 mt-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm text-gray-700">
                      Showing{" "}
                      <span className="font-medium">
                        {(currentPage - 1) * limit + 1}
                      </span>{" "}
                      to{" "}
                      <span className="font-medium">
                        {Math.min(currentPage * limit, totalCount)}
                      </span>{" "}
                      of <span className="font-medium">{totalCount}</span>{" "}
                      requests
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={!hasPrevPage || isLoading}
                      className="inline-flex items-center px-3 py-2 rounded-md bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <FaChevronLeft className="h-4 w-4 mr-1" />
                      Previous
                    </button>
                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={!hasNextPage || isLoading}
                      className="inline-flex items-center px-3 py-2 rounded-md bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                      <FaChevronRight className="h-4 w-4 ml-1" />
                    </button>
                  </div>
                </div>

                {/* Page Numbers */}
                <div className="flex justify-center mt-4">
                  <nav className="flex space-x-2">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                      (page) => (
                        <button
                          key={page}
                          onClick={() => handlePageChange(page)}
                          disabled={isLoading}
                          className={`px-3 py-1 rounded-md text-sm font-medium ${
                            currentPage === page
                              ? "bg-indigo-600 text-white"
                              : "text-gray-700 hover:bg-gray-100"
                          } ${isLoading ? "opacity-50" : ""}`}
                        >
                          {page}
                        </button>
                      )
                    )}
                  </nav>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default MyRequestsTab;
