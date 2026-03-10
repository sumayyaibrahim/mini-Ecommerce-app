import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './index.css';

const API_URL = 'https://sumayya-ecom-be-601301135282.us-central1.run.app/api/products';

import ProductForm from './ProductForm';

const AdminProductPage = () => {
  const [products, setProducts] = useState([]);
  // formData state is no longer needed here as it's managed by ProductForm
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // We need a way to pass the product to edit down to the form
  const [editingProduct, setEditingProduct] = useState(null);

  // New states for Toast and Modal
  const [productToDelete, setProductToDelete] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await axios.get(API_URL);
      setProducts(response.data);
      setError('');
    } catch (err) {
      console.error("Error fetching products:", err);
      // Fallback for UI demonstration if backend is down
      setError('Failed to fetch from backend. Showing demo data.');
      if (products.length === 0) {
        setProducts([
          { _id: '1', name: 'Premium Wireless Headphones', price: 299.99, description: 'Noise-cancelling over-ear headphones.', category: 'Electronics', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80', stock: 50 },
          { _id: '2', name: 'Ergonomic Office Chair', price: 199.50, description: 'Adjustable lumbar support.', category: 'Furniture', image: 'https://images.unsplash.com/photo-1505740106531-4243f7383311?auto=format&fit=crop&w=800&q=80', stock: 15 },
          { _id: '3', name: 'Smart Watch Series 7', price: 399.00, description: 'Advanced fitness tracking.', category: 'Electronics', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80', stock: 25 },
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (formData) => {
    try {
      setLoading(true);
      setError('');
      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, formData);
        setSuccess('Product updated successfully!');
      } else {
        await axios.post(API_URL, formData);
        setSuccess('Product added successfully!');
      }
      setEditingId(null);
      setEditingProduct(null);
      fetchProducts();

      setTimeout(() => setSuccess(''), 3000);
      const tableSection = document.querySelector('.table-section');
      if (tableSection) window.scrollTo({ top: tableSection.offsetTop - 80, behavior: 'smooth' });
    } catch (err) {
      console.error("Error saving product:", err);
      setSuccess('');
      const errorMsg = err.response?.data?.message || err.message || 'Failed to save product.';
      setError(`Error: ${errorMsg}`);
      // Demo fallback behavior
      if (err.message === 'Network Error' || err.code === 'ERR_NETWORK') {
        if (editingId) {
          setProducts(products.map(p => p._id === editingId ? { ...p, ...formData, price: Number(formData.price), stock: Number(formData.stock) } : p));
          setSuccess('Product updated successfully (Demo Mode)');
        } else {
          setProducts([...products, { ...formData, _id: Date.now().toString(), price: Number(formData.price), stock: Number(formData.stock) }]);
          setSuccess('Product added successfully (Demo Mode)');
        }
        setEditingId(null);
        setEditingProduct(null);

        setTimeout(() => setSuccess(''), 3000);
        const tableSection = document.querySelector('.table-section');
        if (tableSection) window.scrollTo({ top: tableSection.offsetTop - 80, behavior: 'smooth' });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (product) => {
    setEditingId(product._id);
    setEditingProduct(product);
    const formSection = document.querySelector('.form-section');
    if (formSection) window.scrollTo({ top: formSection.offsetTop - 80, behavior: 'smooth' });
  };

  const confirmDelete = (id) => {
    setProductToDelete(id);
  };

  const handleDelete = async () => {
    if (!productToDelete) return;
    const id = productToDelete;

    try {
      setLoading(true);
      await axios.delete(`${API_URL}/${id}`);
      fetchProducts();
      setSuccess('Product deleted successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error("Error deleting product:", err);
      setError('Failed to delete product.');
      // Demo fallback
      if (err.message === 'Network Error' || err.code === 'ERR_NETWORK') {
        setProducts(products.filter(p => p._id !== id));
        setSuccess('Product deleted successfully (Demo)');
        setTimeout(() => setSuccess(''), 3000);
      }
    } finally {
      setLoading(false);
      setProductToDelete(null);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingProduct(null);
  };

  return (
    <div className="admin-container">
      <header className="admin-header">
        <h1>Product Management</h1>
        <p>Manage your store inventory efficiently</p>
      </header>

      {error && <div className="error-banner">{error}</div>}
      {success && (
        <div className="success-banner" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', borderLeft: '4px solid var(--success)', color: '#047857', padding: '1rem 1.5rem', borderRadius: '0 var(--border-radius) var(--border-radius) 0', marginBottom: '2rem', fontWeight: '500' }}>
          {success}
        </div>
      )}

      <div className="admin-content">
        <div className="form-section panel">
          <h2>{editingId ? 'Edit Product' : 'Add New Product'}</h2>
          <ProductForm
            initialData={editingProduct}
            onSubmit={handleSubmit}
            onCancel={handleCancelEdit}
            loading={loading}
          />
        </div>

        <div className="table-section panel">
          <div className="table-header">
            <h2>Product List</h2>
            <span className="badge">{products.length} Items</span>
          </div>

          <div className="product-grid">
            {loading && products.length === 0 ? (
              Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="product-card">
                  <div className="card-image-container skeleton">
                    <div className="skeleton-img"></div>
                  </div>
                  <div className="card-body">
                    <div className="skeleton skeleton-text long"></div>
                    <div className="skeleton skeleton-text short"></div>
                    <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between' }}>
                      <div className="skeleton skeleton-text short" style={{ width: '30%', margin: 0 }}></div>
                      <div className="skeleton skeleton-text short" style={{ width: '30%', margin: 0 }}></div>
                    </div>
                  </div>
                  <div className="card-footer" style={{ gap: '0.5rem' }}>
                    <div className="skeleton skeleton-btn" style={{ height: '32px', width: '60px' }}></div>
                    <div className="skeleton skeleton-btn" style={{ height: '32px', width: '60px' }}></div>
                  </div>
                </div>
              ))
            ) : products.length === 0 ? (
              <div className="grid-message">No products found. Add one above.</div>
            ) : (
              products.map(product => (
                <div key={product._id} className="product-card">
                  <div className="card-image-container">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="product-image"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'https://images.unsplash.com/photo-1560393464-5c69a73c5770?auto=format&fit=crop&w=400&q=60';
                          e.target.classList.add('error-image');
                        }}
                      />
                    ) : (
                      <div className="placeholder-img" />
                    )}
                  </div>
                  <div className="card-body">
                    <div className="card-title-row">
                      <h3 className="fw-bold product-name">{product.name}</h3>
                      <span className="category-tag">{product.category}</span>
                    </div>
                    <div className="card-price-row">
                      <span className="price-col">${Number(product.price).toFixed(2)}</span>
                      <span className={`stock-badge ${Number(product.stock) > 10 ? 'in-stock' : Number(product.stock) > 0 ? 'low-stock' : 'out-of-stock'}`}>
                        {product.stock} in stock
                      </span>
                    </div>
                  </div>
                  <div className="card-footer">
                    <button className="btn-icon edit" onClick={() => handleEdit(product)} title="Edit">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                      Edit
                    </button>
                    <button className="btn-icon delete" onClick={() => confirmDelete(product._id)} title="Delete">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {productToDelete && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Confirm Deletion</h3>
            <p>Are you sure you want to delete this product? This action cannot be undone.</p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setProductToDelete(null)} disabled={loading}>
                Cancel
              </button>
              <button className="btn-primary" style={{ backgroundColor: 'var(--danger)' }} onClick={handleDelete} disabled={loading}>
                {loading ? 'Deleting...' : 'Delete Product'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Toast Container (Fallback if error-banner isn't desired at top) */}
      <div className="toast-container">
        {/* We can transition away from inline banners if needed, but keeping existing is fine */}
      </div>
    </div>
  );
};

export default AdminProductPage;
