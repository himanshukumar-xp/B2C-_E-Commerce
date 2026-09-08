import React, { useState } from 'react';
import {
  PackagePlus,
  Image,
  Layers,
  DollarSign,
  Boxes,
  Plus,
  Trash2,
  Sparkles,
  ArrowLeft,
  Check,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const PRESET_IMAGES = [
  { label: 'Studio Mic', url: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80' },
  { label: 'Mechanical Board', url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80' },
  { label: 'Smart Watch', url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80' },
  { label: 'Leather Tote', url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80' },
];

const AddProductPage = ({ onBack, onProductCreated }) => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [brand, setBrand] = useState('Nexus Studio');
  const [price, setPrice] = useState('');
  const [discountPrice, setDiscountPrice] = useState('');
  const [stock, setStock] = useState('20');
  const [imageUrl, setImageUrl] = useState('https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80');
  const [description, setDescription] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);

  // Dynamic specs array
  const [specs, setSpecs] = useState([
    { key: 'Warranty', value: '2-Year Manufacturer' },
    { key: 'Origin', value: 'Designed in California' },
  ]);

  const [loading, setLoading] = useState(false);

  const handleAddSpec = () => {
    setSpecs([...specs, { key: '', value: '' }]);
  };

  const handleRemoveSpec = (index) => {
    setSpecs(specs.filter((_, idx) => idx !== index));
  };

  const handleSpecChange = (index, field, value) => {
    const updated = [...specs];
    updated[index][field] = value;
    setSpecs(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title || !price || !description || !imageUrl) {
      addToast('Please fill out all required fields', 'error');
      return;
    }

    setLoading(true);
    try {
      const filteredSpecs = specs.filter((s) => s.key.trim() && s.value.trim());

      const res = await fetch('http://localhost:5000/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`,
        },
        body: JSON.stringify({
          title,
          category,
          brand,
          price: Number(price),
          discountPrice: discountPrice ? Number(discountPrice) : 0,
          stock: Number(stock) || 10,
          images: [imageUrl],
          description,
          specs: filteredSpecs,
          isFeatured,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        addToast(`Product "${data.product.title}" added to catalog!`, 'success');
        onProductCreated(data.product._id);
      } else {
        addToast(data.message || 'Error creating product', 'error');
      }
    } catch (err) {
      addToast('Failed to add product to catalog', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container animate-fade-in" style={{ padding: '40px 24px', maxWidth: '840px' }}>
      <button
        onClick={onBack}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          background: 'none',
          border: 'none',
          color: 'var(--text-muted)',
          fontSize: '0.9rem',
          fontWeight: 600,
          cursor: 'pointer',
          marginBottom: '24px',
        }}
      >
        <ArrowLeft size={16} />
        <span>Back</span>
      </button>

      <div className="glass-panel" style={{ padding: '36px', borderRadius: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '24px' }}>
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <PackagePlus size={24} color="#ffffff" />
          </div>
          <div>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>Sell / Add New Product</h1>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              Publish a new item directly to the local MongoDB catalog for all users to browse and buy.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Title */}
          <div className="form-group">
            <label className="form-label">Product Title *</label>
            <input
              type="text"
              required
              placeholder="e.g. Apex HyperDrive Wireless Gaming Mouse"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="form-control"
            />
          </div>

          {/* Category & Brand */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="form-control"
              >
                <option value="Electronics">Electronics</option>
                <option value="Audio & Sound">Audio & Sound</option>
                <option value="Wearables">Wearables</option>
                <option value="Gaming">Gaming</option>
                <option value="Fashion">Fashion</option>
                <option value="Home & Living">Home & Living</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Brand / Manufacturer</label>
              <input
                type="text"
                placeholder="e.g. Vortex"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="form-control"
              />
            </div>
          </div>

          {/* Pricing & Stock */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Regular Price ($) *</label>
              <input
                type="number"
                step="0.01"
                min="1"
                required
                placeholder="199.99"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Discount Price ($) (Optional)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="149.99"
                value={discountPrice}
                onChange={(e) => setDiscountPrice(e.target.value)}
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Available Stock *</label>
              <input
                type="number"
                min="1"
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="form-control"
              />
            </div>
          </div>

          {/* Image URL & Live Preview */}
          <div className="form-group">
            <label className="form-label">Product Image URL *</label>
            <input
              type="url"
              required
              placeholder="https://images.unsplash.com/..."
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="form-control"
            />

            {/* Preset quick images */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Presets:</span>
              {PRESET_IMAGES.map((preset, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => setImageUrl(preset.url)}
                  style={{
                    fontSize: '0.75rem',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid var(--border-subtle)',
                    padding: '3px 8px',
                    borderRadius: '6px',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                  }}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Live Preview */}
            {imageUrl && (
              <div
                style={{
                  marginTop: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <img
                  src={imageUrl}
                  alt="Preview"
                  style={{ width: '56px', height: '56px', borderRadius: '8px', objectFit: 'cover' }}
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
                <span style={{ fontSize: '0.82rem', color: 'var(--accent-emerald)' }}>
                  ✓ Live preview loaded successfully
                </span>
              </div>
            )}
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label">Detailed Description *</label>
            <textarea
              rows={4}
              required
              placeholder="Explain product features, materials, craftsmanship, and benefits..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="form-control"
              style={{ resize: 'vertical' }}
            />
          </div>

          {/* Specifications Generator */}
          <div style={{ borderTop: '1px solid var(--border-subtle)', margin: '24px 0 16px', paddingTop: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <label className="form-label" style={{ marginBottom: 0 }}>
                Technical Specifications (Optional)
              </label>
              <button
                type="button"
                onClick={handleAddSpec}
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '0.78rem', padding: '4px 10px' }}
              >
                <Plus size={13} />
                <span>Add Spec</span>
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {specs.map((spec, i) => (
                <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <input
                    type="text"
                    placeholder="Spec Name (e.g. Battery)"
                    value={spec.key}
                    onChange={(e) => handleSpecChange(i, 'key', e.target.value)}
                    className="form-control"
                    style={{ flex: 1, padding: '8px 12px', fontSize: '0.88rem' }}
                  />
                  <input
                    type="text"
                    placeholder="Value (e.g. 40 Hours)"
                    value={spec.value}
                    onChange={(e) => handleSpecChange(i, 'value', e.target.value)}
                    className="form-control"
                    style={{ flex: 1, padding: '8px 12px', fontSize: '0.88rem' }}
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveSpec(i)}
                    style={{
                      background: 'rgba(244, 63, 94, 0.1)',
                      border: 'none',
                      color: '#fb7185',
                      padding: '8px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary btn-lg"
            style={{ width: '100%', marginTop: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
          >
            <Sparkles size={18} />
            <span>{loading ? 'Publishing Product...' : 'Publish Product to Catalog'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddProductPage;
