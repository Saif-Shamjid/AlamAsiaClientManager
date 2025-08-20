import { useState, useEffect } from "react";
import {
  FaTrash,
  FaBuilding,
  FaSearch,
  FaMapMarkerAlt,
  FaTimes,
  FaUser,
  FaIdCard,
  FaExclamationTriangle,
  FaCheck,
} from "react-icons/fa";

// Success Toast Component
const SuccessToast = ({ message, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000);

    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-fade-in-up">
      <div className="bg-white rounded-lg shadow-lg border-l-4 border-green-500 p-4 max-w-sm flex items-start">
        <div className="flex-shrink-0">
          <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
            <FaCheck className="text-green-600" />
          </div>
        </div>
        <div className="ml-3 flex-1">
          <p className="text-sm font-medium text-gray-900">Success!</p>
          <p className="mt-1 text-sm text-gray-600">{message}</p>
        </div>
        <button
          onClick={onClose}
          className="ml-4 flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <FaTimes className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

// Delete Confirmation Modal Component
const DeleteConfirmationModal = ({ isOpen, onClose, onConfirm, checkPost }) => {
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // Timeout to allow the render to complete before adding the class
      setTimeout(() => setShowModal(true), 10);
    } else {
      setShowModal(false);
    }
  }, [isOpen]);

  if (!isOpen || !checkPost) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto transition-opacity duration-300">
      {/* Transparent overlay that shows background content */}
      <div
        className={`fixed inset-0 bg-black transition-opacity duration-300 ${
          showModal ? "bg-opacity-40" : "bg-opacity-0"
        }`}
        aria-hidden="true"
        onClick={onClose}
      ></div>

      {/* Modal container */}
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center">
        {/* Modal panel with slide-in animation */}
        <div
          className={`inline-block w-full max-w-md p-6 my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-xl rounded-2xl ${
            showModal
              ? "opacity-100 translate-y-0 scale-100"
              : "opacity-0 translate-y-4 scale-95"
          } duration-300`}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium leading-6 text-gray-900 flex items-center">
              <div className="p-2 mr-2 rounded-full bg-red-100">
                <FaExclamationTriangle className="text-red-600" />
              </div>
              Confirm Deletion
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <FaTimes className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-2">
            <p className="text-sm text-gray-500">
              Are you sure you want to request deletion of the checkpost for{" "}
              <span className="font-medium text-indigo-700">
                {checkPost.username}
              </span>
              ? This action will require administrator approval.
            </p>

            <div className="p-4 mt-4 bg-gray-50 rounded-lg">
              <div className="flex items-center mb-2">
                <FaUser className="text-indigo-500 mr-2" />
                <span className="font-medium">Username:</span>
                <span className="ml-2">{checkPost.username}</span>
              </div>
              <div className="flex items-center mb-2">
                <FaMapMarkerAlt className="text-indigo-500 mr-2" />
                <span className="font-medium">Location:</span>
                <span className="ml-2">{checkPost.checkPostLocation}</span>
              </div>
              <div className="flex items-center">
                <FaIdCard className="text-indigo-500 mr-2" />
                <span className="font-medium">Role:</span>
                <span className="ml-2">{checkPost.role}</span>
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-end space-x-3">
            <button
              type="button"
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-transparent rounded-lg hover:bg-gray-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-gray-500 transition-colors"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="button"
              className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-lg hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-red-500 transition-colors"
              onClick={() => {
                onConfirm(checkPost._id);
                onClose();
              }}
            >
              <FaTrash className="inline mr-2" />
              Request Deletion
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const ViewCheckPostsTab = ({ checkPostMen, onDeleteRequest, loading }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedCheckPost, setSelectedCheckPost] = useState(null);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const handleDeleteClick = (checkPost) => {
    setSelectedCheckPost(checkPost);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async (checkPostId) => {
    await onDeleteRequest(checkPostId);
    // Show success message
    setSuccessMessage(
      "Deletion request sent successfully! Awaiting admin approval."
    );
    setShowSuccessToast(true);
  };

  // Filter checkposts based on search term
  const filteredCheckPosts = checkPostMen.filter(
    (checkPost) =>
      checkPost.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      checkPost.checkPostLocation
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      checkPost.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-indigo-600 mb-4"></div>
        <p className="text-indigo-700 font-medium">Loading checkposts...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-indigo-100 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div className="flex items-center mb-4 md:mb-0">
            <div className="bg-indigo-600 p-3 rounded-lg mr-4">
              <FaBuilding className="text-white text-2xl" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-indigo-900">
                CheckPost Management
              </h2>
              <p className="text-indigo-600">
                Manage all security checkpoint accounts
              </p>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative w-full md:w-64">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FaSearch className="text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search checkposts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
            />
          </div>
        </div>

        {checkPostMen.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center">
            <div className="mx-auto w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center mb-6">
              <FaBuilding className="text-indigo-400 text-4xl" />
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              No CheckPost Accounts
            </h3>
            <p className="text-gray-500 mb-6">
              No checkpost accounts have been created yet.
            </p>
            <button className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
              Create First CheckPost
            </button>
          </div>
        ) : (
          <>
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-xl shadow-md p-5 border-l-4 border-indigo-500">
                <div className="flex items-center">
                  <div className="bg-indigo-100 p-3 rounded-lg mr-4">
                    <FaBuilding className="text-indigo-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Total CheckPosts</p>
                    <p className="text-2xl font-bold text-indigo-800">
                      {checkPostMen.length}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-md p-5 border-l-4 border-green-500">
                <div className="flex items-center">
                  <div className="bg-green-100 p-3 rounded-lg mr-4">
                    <FaUser className="text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Active Accounts</p>
                    <p className="text-2xl font-bold text-green-800">
                      {checkPostMen.length}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-md p-5 border-l-4 border-blue-500">
                <div className="flex items-center">
                  <div className="bg-blue-100 p-3 rounded-lg mr-4">
                    <FaIdCard className="text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Unique Locations</p>
                    <p className="text-2xl font-bold text-blue-800">
                      {
                        new Set(checkPostMen.map((cp) => cp.checkPostLocation))
                          .size
                      }
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* CheckPosts Table/Cards */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-800">
                  All CheckPost Accounts
                </h3>
                <span className="text-sm text-gray-500">
                  {filteredCheckPosts.length} of {checkPostMen.length} accounts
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
                        Username
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Location
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Role
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredCheckPosts.map((checkPost) => (
                      <tr
                        key={checkPost._id}
                        className="hover:bg-indigo-50 transition-colors duration-150"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="bg-indigo-100 p-2 rounded-lg mr-3">
                              <FaUser className="text-indigo-600" />
                            </div>
                            <div className="text-sm font-medium text-gray-900">
                              {checkPost.username}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <FaMapMarkerAlt className="text-gray-400 mr-2" />
                            <div className="text-sm text-gray-600">
                              {checkPost.checkPostLocation}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-indigo-100 text-indigo-800">
                            {checkPost.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button
                            onClick={() => handleDeleteClick(checkPost)}
                            className="text-red-600 hover:text-red-900 transition-colors duration-200 flex items-center justify-end w-full"
                          >
                            <FaTrash className="mr-1" />
                            Request Deletion
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card View */}
              <div className="md:hidden">
                {filteredCheckPosts.map((checkPost) => (
                  <div
                    key={checkPost._id}
                    className="border-b border-gray-200 p-4 hover:bg-indigo-50 transition-colors duration-150"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex items-center mb-2">
                        <div className="bg-indigo-100 p-2 rounded-lg mr-3">
                          <FaUser className="text-indigo-600" />
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">
                            {checkPost.username}
                          </div>
                          <div className="text-sm text-indigo-600">
                            {checkPost.role}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteClick(checkPost)}
                        className="text-red-600 p-2 rounded-lg hover:bg-red-50 transition-colors"
                      >
                        <FaTrash />
                      </button>
                    </div>
                    <div className="flex items-center mt-2 text-sm text-gray-600">
                      <FaMapMarkerAlt className="text-gray-400 mr-2" />
                      {checkPost.checkPostLocation}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDeleteConfirm}
        checkPost={selectedCheckPost}
      />

      {/* Success Toast */}
      {showSuccessToast && (
        <SuccessToast
          message={successMessage}
          onClose={() => setShowSuccessToast(false)}
        />
      )}

      {/* Add custom animation styles */}
      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translate3d(0, 40px, 0);
          }
          to {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.5s ease-out;
        }
      `}</style>
    </div>
  );
};

export default ViewCheckPostsTab;
