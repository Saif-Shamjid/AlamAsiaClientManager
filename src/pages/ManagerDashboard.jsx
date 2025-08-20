import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { io } from 'socket.io-client';

const ManagerDashboard = () => {
  const { user, token } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('create');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Form states
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [checkPostLocation, setCheckPostLocation] = useState('');
  const [requestType, setRequestType] = useState('CHECKPOST_CREATE');

  // Data states
  const [checkPostMen, setCheckPostMen] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [totalRequests, setTotalRequests] = useState(0);
  const pageSize = 10;

  // Socket connection
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (user) {
      // Initialize socket connection
      const newSocket = io('http://localhost:3000', {
        auth: { token }
      });
      setSocket(newSocket);

      // Fetch initial data
      fetchCheckPostMen();
      fetchMyRequests();

      // Clean up on unmount
      return () => newSocket.close();
    }
  }, [user, token]);

  useEffect(() => {
    if (socket) {
      const handleSocketEvent = () => {
        // Refetch all relevant data when any update comes
        fetchCheckPostMen();
        fetchMyRequests();
      };
  
      // Listen to all relevant events
      socket.on('request_update', handleSocketEvent);
      socket.on('request_approved', handleSocketEvent);
      socket.on('request_rejected', handleSocketEvent);
  
      return () => {
        socket.off('request_update', handleSocketEvent);
        socket.off('request_approved', handleSocketEvent);
        socket.off('request_rejected', handleSocketEvent);
      };
    }
  }, [socket]); // Only depends on socket


  const fetchCheckPostMen = async () => {
    try {
      setLoading(true);
      const response = await api.get('/checkpost');
      setCheckPostMen(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch checkpost men');
    } finally {
      setLoading(false);
    }
  };

  const fetchMyRequests = async (page = 1) => {
    try {
      setLoading(true);
      const response = await api.get(`/request/my-requests?page=${page}&limit=${pageSize}`);
      setMyRequests(response.data.requests || response.data);
      setTotalRequests(response.data.total || response.data.length);
      setCurrentPage(page);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch your requests');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRequest = async (e) => {
    e.preventDefault();
    try {
      setError('');
      const response = await api.post('/request', {
        requestType,
        payload: {
          username,
          password,
          checkPostLocation,
          role: `checkpost${checkPostMen.length + 1}`
        }
      });
      
      setSuccess('Request submitted successfully!');
      setTimeout(() => setSuccess(''), 3000);
      
      // Reset form
      setUsername('');
      setPassword('');
      setCheckPostLocation('');
      
      // Update requests list
      setMyRequests(prev => [response.data, ...prev]);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit request');
    }
  };

  const handleDeleteRequest = async (checkPostId) => {
    try {
      if (window.confirm('Are you sure you want to request deletion of this checkpost?')) {
        const response = await api.post('/request', {
          requestType: 'CHECKPOST_DELETE',
          payload: { id: checkPostId }
        });
        
        setSuccess('Deletion request submitted successfully!');
        setTimeout(() => setSuccess(''), 3000);
        
        // Update requests list
        setMyRequests(prev => [response.data, ...prev]);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit deletion request');
    }
  };

  const renderRequestStatus = (status) => {
    switch (status) {
      case 'PENDING':
        return <span className="status-pending">Pending Approval</span>;
      case 'APPROVED':
        return <span className="status-approved">Approved</span>;
      case 'REJECTED':
        return <span className="status-rejected">Rejected</span>;
      default:
        return status;
    }
  };

  return (
    <div className="manager-dashboard">
      <h2>Manager Dashboard</h2>
      <p>Welcome, {user?.username}</p>
      
      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <div className="tabs">
        <button 
          className={activeTab === 'create' ? 'active' : ''}
          onClick={() => setActiveTab('create')}
        >
          Create CheckPost
        </button>
        <button 
          className={activeTab === 'view' ? 'active' : ''}
          onClick={() => setActiveTab('view')}
        >
          View CheckPosts
        </button>
        <button 
          className={activeTab === 'requests' ? 'active' : ''}
          onClick={() => setActiveTab('requests')}
        >
          My Requests
        </button>
      </div>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <div className="content-area">
          {activeTab === 'create' && (
            <div className="create-checkpost">
              <h3>Request New CheckPost Account</h3>
              <form onSubmit={handleCreateRequest}>
                <div className="form-group">
                  <label>Username:</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Password:</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>CheckPost Location:</label>
                  <input
                    type="text"
                    value={checkPostLocation}
                    onChange={(e) => setCheckPostLocation(e.target.value)}
                    required
                  />
                </div>
                <button type="submit">Submit Request</button>
              </form>
            </div>
          )}

          {activeTab === 'view' && (
            <div className="checkpost-list">
              <h3>CheckPost Men</h3>
              {checkPostMen.length === 0 ? (
                <p>No checkpost men found</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Username</th>
                      <th>Location</th>
                      <th>Role</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {checkPostMen.map(checkPost => (
                      <tr key={checkPost._id}>
                        <td>{checkPost.username}</td>
                        <td>{checkPost.checkPostLocation}</td>
                        <td>{checkPost.role}</td>
                        <td>
                          <button 
                            onClick={() => handleDeleteRequest(checkPost._id)}
                            className="delete-btn"
                          >
                            Request Deletion
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {activeTab === 'requests' && (
            <div className="my-requests">
              <h3>My Requests</h3>
              {myRequests.length === 0 ? (
                <p>No requests found</p>
              ) : (
                <>
                  <table>
                    <thead>
                      <tr>
                        <th>Type</th>
                        <th>Details</th>
                        <th>Status</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {myRequests.map(request => (
                        <tr key={request._id} className={`status-${request.status.toLowerCase()}`}>
                          <td>
                            {request.requestType === 'CHECKPOST_CREATE' 
                              ? 'Create CheckPost' 
                              : 'Delete CheckPost'}
                          </td>
                          <td>
                            {request.status === 'REJECTED' ? (
                              'Request was rejected'
                            ) : request.status === 'APPROVED' ? (
                              'Request was approved'
                            ) : (
                              request.requestType === 'CHECKPOST_CREATE' ? (
                                `Create ${request.payload.username} at ${request.payload.checkPostLocation}`
                              ) : (
                                `Delete checkpost with ID: ${request.payload.id}`
                              )
                            )}
                          </td>
                          <td>{renderRequestStatus(request.status)}</td>
                          <td>{new Date(request.createdAt).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="pagination">
                    <button 
                      onClick={() => fetchMyRequests(currentPage - 1)}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </button>
                    <span>Page {currentPage} of {Math.ceil(totalRequests / pageSize)}</span>
                    <button 
                      onClick={() => fetchMyRequests(currentPage + 1)}
                      disabled={currentPage * pageSize >= totalRequests}
                    >
                      Next
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}

      <style jsx>{`
        .manager-dashboard {
          padding: 20px;
          max-width: 1200px;
          margin: 0 auto;
        }
        .tabs {
          display: flex;
          margin-bottom: 20px;
          border-bottom: 1px solid #ccc;
        }
        .tabs button {
          padding: 10px 20px;
          background: none;
          border: none;
          cursor: pointer;
          font-size: 16px;
          border-bottom: 3px solid transparent;
        }
        .tabs button.active {
          border-bottom: 3px solid #1890ff;
          font-weight: bold;
        }
        .error-message {
          color: #f5222d;
          margin: 10px 0;
          padding: 10px;
          background: #fff1f0;
          border: 1px solid #ffa39e;
          border-radius: 4px;
        }
        .success-message {
          color: #52c41a;
          margin: 10px 0;
          padding: 10px;
          background: #f6ffed;
          border: 1px solid #b7eb8f;
          border-radius: 4px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 20px;
        }
        th, td {
          padding: 12px;
          text-align: left;
          border-bottom: 1px solid #ddd;
        }
        th {
          background-color: #f5f5f5;
          font-weight: bold;
        }
        tr:hover {
          background-color: #f9f9f9;
        }
        .status-pending {
          color: #faad14;
          font-weight: bold;
        }
        .status-approved {
          color: #52c41a;
          font-weight: bold;
        }
        .status-rejected {
          color: #f5222d;
          font-weight: bold;
        }
        .status-pending {
          background-color: #fffbe6;
        }
        .status-approved {
          background-color: #f6ffed;
        }
        .status-rejected {
          background-color: #fff1f0;
        }
        .form-group {
          margin-bottom: 15px;
        }
        .form-group label {
          display: block;
          margin-bottom: 5px;
          font-weight: bold;
        }
        .form-group input {
          width: 100%;
          padding: 8px;
          border: 1px solid #d9d9d9;
          border-radius: 4px;
        }
        button {
          padding: 6px 12px;
          border: none;
          border-radius: 4px;
          cursor: pointer;
        }
        .delete-btn {
          background-color: #f5222d;
          color: white;
        }
        .pagination {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 20px;
          margin-top: 20px;
        }
        .pagination button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
};

export default ManagerDashboard;