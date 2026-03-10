import React, { useState, useEffect } from 'react';

const ProductForm = ({ initialData, onSubmit, onCancel, loading }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    category: '',
    image: ''
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        description: initialData.description || '',
        price: initialData.price || '',
        stock: initialData.stock || '',
        category: initialData.category || '',
        image: initialData.image || ''
      });
    } else {
      setFormData({
        name: '',
        description: '',
        price: '',
        stock: '',
        category: '',
        image: ''
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Validation
    if (Number(formData.price) <= 0) {
      alert("Price must be greater than 0");
      return;
    }
    if (Number(formData.stock) < 0) {
      alert("Stock cannot be negative");
      return;
    }
    const submissionData = {
      ...formData,
      price: Number(formData.price),
      stock: Number(formData.stock)
    };
    onSubmit(submissionData);
  };

  return (
    <form onSubmit={handleSubmit} className="product-form">
      <div className="form-group row">
        <div className="input-group">
          <label>Product Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            placeholder="e.g. Wireless Mouse"
          />
        </div>
        <div className="input-group half">
          <label>Price ($)</label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            name="price"
            value={formData.price}
            onChange={handleChange}
            required
            placeholder="0.00"
          />
        </div>
      </div>

      <div className="form-group">
        <label>Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          required
          placeholder="Detailed product description..."
          rows="3"
        ></textarea>
      </div>

      <div className="form-group row">
        <div className="input-group">
          <label>Category</label>
          <input
            type="text"
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
            placeholder="e.g. Electronics"
          />
        </div>
        <div className="input-group half">
          <label>Stock Quantity</label>
          <input
            type="number"
            min="0"
            name="stock"
            value={formData.stock}
            onChange={handleChange}
            required
            placeholder="0"
          />
        </div>
      </div>

      <div className="form-group">
        <label>Image URL</label>
        <input
          type="url"
          name="image"
          value={formData.image}
          onChange={handleChange}
          required
          placeholder="https://..."
        />
      </div>

      <div className="form-actions">
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Saving...' : initialData ? 'Update Product' : 'Add Product'}
        </button>
        {initialData && (
          <button type="button" className="btn-secondary" onClick={onCancel} disabled={loading}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default ProductForm;
