import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './index.css';

const API_URL = 'https://sumayya-ecom-be-601301135282.us-central1.run.app/api/orders';

const AdminOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await axios.get(API_URL);
      setOrders(response.data);
      setError('');
    } catch (err) {
      console.error("Error fetching orders:", err);
      // Fallback for UI demonstration if backend is down
      setError('Failed to fetch from backend. Showing demo data.');
      if (orders.length === 0) {
        setOrders([
          {
            _id: 'ORD-1001',
            customerName: 'Alice Johnson',
            items: [
              { name: 'Premium Wireless Headphones', quantity: 1, price: 299.99 }
            ],
            totalPrice: 299.99,
            status: 'Pending',
            createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
          },
          {
            _id: 'ORD-1002',
            customerName: 'Bob Smith',
            items: [
              { name: 'Ergonomic Office Chair', quantity: 2, price: 199.50 },
              { name: 'Wireless Mouse', quantity: 1, price: 49.99 }
            ],
            totalPrice: 448.99,
            status: 'Shipped',
            createdAt: new Date(Date.now() - 86400000 * 5).toISOString()
          },
          {
            _id: 'ORD-1003',
            customerName: 'Charlie Davis',
            items: [
              { name: 'Mechanical Keyboard', quantity: 1, price: 129.99 }
            ],
            totalPrice: 129.99,
            status: 'Delivered',
            createdAt: new Date(Date.now() - 86400000 * 10).toISOString()
          }
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    if (!window.confirm(`Are you sure you want to change status to ${newStatus}?`)) return;

    try {
      setUpdatingId(orderId);
      await axios.put(`${API_URL}/${orderId}/status`, { status: newStatus });

      // Update local state to reflect the change immediately
      setOrders(orders.map(order =>
        order._id === orderId ? { ...order, status: newStatus } : order
      ));

      // We could also re-fetch the entire list
      // fetchOrders();

    } catch (err) {
      console.error("Error updating order status:", err);
      // Demo fallback
      if (err.message === 'Network Error' || err.code === 'ERR_NETWORK') {
        setOrders(orders.map(order =>
          order._id === orderId ? { ...order, status: newStatus } : order
        ));
      } else {
        setError(`Failed to update status for order ${orderId}.`);
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Pending': return 'status-badge pending';
      case 'Shipped': return 'status-badge shipped';
      case 'Delivered': return 'status-badge delivered';
      default: return 'status-badge default';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const numDate = Number(dateString);
    const date = isNaN(numDate) ? new Date(dateString) : new Date(numDate);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  return (
    <div className="admin-container">
      <header className="admin-header">
        <h1>Order Management</h1>
        <p>View and update customer order statuses</p>
      </header>

      {error && <div className="error-banner">{error}</div>}

      <div className="admin-content full-width">
        <div className="table-section panel">
          <div className="table-header">
            <h2>Order List</h2>
            <div className="header-actions">
              <button onClick={fetchOrders} className="btn-secondary btn-sm" disabled={loading}>
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>
                Refresh
              </button>
              <span className="badge">{orders.length} Total</span>
            </div>
          </div>

          <div className="table-container">
            <table className="product-table orders-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Date</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total Price</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading && orders.length === 0 ? (
                  Array.from({ length: 5 }).map((_, index) => (
                    <tr key={index}>
                      <td><div className="skeleton skeleton-text short"></div></td>
                      <td><div className="skeleton skeleton-text short" style={{ width: '80%' }}></div></td>
                      <td><div className="skeleton skeleton-text long"></div></td>
                      <td>
                        <div className="skeleton skeleton-text long"></div>
                        <div className="skeleton skeleton-text short" style={{ width: '40%' }}></div>
                      </td>
                      <td><div className="skeleton skeleton-text short" style={{ width: '50%' }}></div></td>
                      <td><div className="skeleton skeleton-text short" style={{ width: '80%', height: '24px', borderRadius: '12px' }}></div></td>
                      <td><div className="skeleton skeleton-btn" style={{ height: '32px' }}></div></td>
                    </tr>
                  ))
                ) : orders.length === 0 ? (
                  <tr><td colSpan="7" className="text-center">No orders found.</td></tr>
                ) : (
                  orders.map(order => (
                    <tr key={order._id} className={updatingId === order._id ? 'updating-row' : ''}>
                      <td className="fw-bold fs-sm id-col" title={order._id}>
                        {order._id.length > 12 ? `${order._id.substring(0, 10)}...` : order._id}
                      </td>
                      <td className="date-col text-muted">{formatDate(order.createdAt)}</td>
                      <td className="customer-col">
                        <div className="customer-name">{order.customerName || 'Unknown User'}</div>
                      </td>
                      <td>
                        <div className="items-list">
                          {order.items && order.items.length > 0 ? (
                            order.items.map((item, idx) => (
                              <div key={idx} className="item-line">
                                <span className="item-qty">{item.quantity}x</span> {item.name}
                              </div>
                            ))
                          ) : (
                            <span className="text-muted italic">No items details</span>
                          )}
                        </div>
                      </td>
                      <td className="price-col fw-bold">${Number(order.totalPrice || 0).toFixed(2)}</td>
                      <td>
                        <span className={getStatusBadgeClass(order.status)}>
                          {order.status}
                        </span>
                      </td>
                      <td className="actions-cell">
                        <select
                          className="status-select"
                          value={order.status}
                          onChange={(e) => handleStatusChange(order._id, e.target.value)}
                          disabled={updatingId === order._id || order.status === 'Delivered'}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOrdersPage;
