import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './index.css';

const API_URL = 'http://localhost:5000/api/products';

import ProductForm from './ProductForm';

const AdminProductPage = () => {
  const [products, setProducts] = useState([]);
  // formData state is no longer needed here as it's managed by ProductForm
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // We need a way to pass the product to edit down to the form
  const [editingProduct, setEditingProduct] = useState(null);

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
            { _id: '1', name: 'Premium Wireless Headphones', price: 299.99, description: 'Noise-cancelling over-ear headphones.', category: 'Electronics', imageUrl: 'https://via.placeholder.com/150', stock: 50 },
            { _id: '2', name: 'Ergonomic Office Chair', price: 199.50, description: 'Adjustable lumbar support.', category: 'Furniture', imageUrl: 'https://via.placeholder.com/150', stock: 15 },
          ]);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (formData) => {
    try {
      setLoading(true);
      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, formData);
      } else {
        await axios.post(API_URL, formData);
      }
      setEditingId(null);
      setEditingProduct(null);
      fetchProducts();
    } catch (err) {
      console.error("Error saving product:", err);
      setError('Failed to save product. Check console log.');
      // Demo fallback behavior
      if (err.message === 'Network Error' || err.code === 'ERR_NETWORK') {
          if (editingId) {
              setProducts(products.map(p => p._id === editingId ? { ...p, ...formData, price: Number(formData.price), stock: Number(formData.stock) } : p));
          } else {
              setProducts([...products, { ...formData, _id: Date.now().toString(), price: Number(formData.price), stock: Number(formData.stock) }]);
          }
          setEditingId(null);
          setEditingProduct(null);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (product) => {
    setEditingId(product._id);
    setEditingProduct(product);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      setLoading(true);
      await axios.delete(`${API_URL}/${id}`);
      fetchProducts();
    } catch (err) {
      console.error("Error deleting product:", err);
      setError('Failed to delete product.');
      // Demo fallback
      if (err.message === 'Network Error' || err.code === 'ERR_NETWORK') {
         setProducts(products.filter(p => p._id !== id));
      }
    } finally {
      setLoading(false);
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
          
          <div className="table-container">
            <table className="product-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading && products.length === 0 ? (
                  <tr><td colSpan="6" className="text-center">Loading products...</td></tr>
                ) : products.length === 0 ? (
                  <tr><td colSpan="6" className="text-center">No products found. Add one above.</td></tr>
                ) : (
                  products.map(product => (
                    <tr key={product._id}>
                      <td>
                        <div className="img-thumbnail">
                          {product.image ? <img src={product.image} alt={product.name} /> : <div className="placeholder-img" />}
                        </div>
                      </td>
                      <td className="fw-bold">{product.name}</td>
                      <td><span className="category-tag">{product.category}</span></td>
                      <td className="price-col">${Number(product.price).toFixed(2)}</td>
                      <td>
                        <span className={`stock-badge ${Number(product.stock) > 10 ? 'in-stock' : Number(product.stock) > 0 ? 'low-stock' : 'out-of-stock'}`}>
                          {product.stock}
                        </span>
                      </td>
                      <td className="actions-cell">
                        <button className="btn-icon edit" onClick={() => handleEdit(product)} title="Edit">
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                        </button>
                        <button className="btn-icon delete" onClick={() => handleDelete(product._id)} title="Delete">
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                        </button>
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

export default AdminProductPage;
