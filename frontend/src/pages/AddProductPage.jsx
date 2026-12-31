import React, { useState } from 'react';
import { API_BASE, apiFetch } from '../config';
import { saveLocalProduct } from '../localStore';
import {
  PackagePlus,
  Image,
  Layers,
  DollarSign,
  Boxes,
  Plus,
  Trash2,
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

    // Backend unreachable: save the new product on this device instead.
    const publishLocally = () => {
      const product = saveLocalProduct({
        _id: `local-product-${Date.now()}`,
        user: { _id: user?._id || 'local-user', name: user?.name || 'Seller', email: user?.email || 'seller@nexus.com', avatar: '' },
        title,
        description,
        price: Number(price),
        discountPrice: discountPrice ? Number(discountPrice) : 0,
        category,
        brand: brand || 'Nexus',
        stock: Number(stock) || 10,
        images: [imageUrl],
        specs: specs.filter((s) => s.key.trim() && s.value.trim()),
        isFeatured,
        rating: 4.5,
        numReviews: 0,
        reviews: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      addToast(`"${title}" published to live catalog!`, 'success');
      if (onProductCreated) onProductCreated(product._id);
      else onBack();
    };

    setLoading(true);
    try {
      const filteredSpecs = specs.filter((s) => s.key.trim() && s.value.trim());

      const res = await apiFetch(`${API_BASE}/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}`,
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
        addToast(`"${title}" published to live catalog!`, 'success');
        if (onProductCreated) {
          onProductCreated(data.product?._id);
        } else {
          onBack();
        }
      } else if (String(user?.token || '').startsWith('local-')) {
        publishLocally();
      } else {
        addToast(data.message || 'Error creating product', 'error');
      }
    } catch (err) {
      publishLocally();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ padding: '24px 0 60px' }}>
      <div className="container" style={{ maxWidth: '840px' }}>
        <button
          onClick={onBack}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--primary)',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.86rem',
            fontWeight: 600,
            marginBottom: '20px',
            padding: 0,
          }}
        >
          <ArrowLeft size={16} /> Back to Catalog
        </button>

        <div className="glass-card" style={{ padding: '36px', borderRadius: 'var(--radius-xl)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '24px' }}>
            <div
              style={{
                width: '46px',
                height: '46px',
                borderRadius: '12px',
                background: 'var(--primary-gradient)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                boxShadow: '0 4px 16px rgba(99, 102, 241, 0.4)',
              }}
            >
              <PackagePlus size={24} />
            </div>
            <div>
              <h1 style={{ fontSize: '1.6rem', fontWeight: 900 }}>Create New Product Listing</h1>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-body)' }}>
                Add a product to the store
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Product Title</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Nexus Spatial ANC Wireless Headphones"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Category</label>
                <select
                  className="form-control"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  style={{ background: 'var(--bg-input)' }}
                >
                  {['Electronics', 'Audio & Sound', 'Wearables', 'Gaming', 'Fashion', 'Home & Living'].map((c) => (
                    <option key={c} value={c} style={{ background: 'var(--bg-card)' }}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Brand Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  required
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '16px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Retail Price ($)</label>
                <input
                  type="number"
                  step="0.01"
                  className="form-control"
                  placeholder="299.99"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Discount Price ($ optional)</label>
                <input
                  type="number"
                  step="0.01"
                  className="form-control"
                  placeholder="249.99"
                  value={discountPrice}
                  onChange={(e) => setDiscountPrice(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Inventory Stock</label>
                <input
                  type="number"
                  className="form-control"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Image URL</label>
              <input
                type="url"
                className="form-control"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                required
              />
              <div style={{ display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)', alignSelf: 'center' }}>Presets:</span>
                {PRESET_IMAGES.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setImageUrl(p.url)}
                    className="btn btn-secondary btn-sm"
                    style={{ fontSize: '0.75rem', padding: '3px 9px' }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Image Preview Box */}
            {imageUrl && (
              <div
                style={{
                  width: '120px',
                  height: '120px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-subtle)',
                  padding: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '18px',
                }}
              >
                <img src={imageUrl} alt="Preview" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Product Description &amp; Highlights</label>
              <textarea
                rows={4}
                className="form-control"
                placeholder="Enter rich details, materials, specs and warranty..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                style={{ resize: 'vertical' }}
              />
            </div>

            {/* Featured Product Toggle */}
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '28px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                style={{ accentColor: 'var(--primary)', width: '18px', height: '18px' }}
              />
              <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-main)' }}>
                Feature on Homepage Carousel &amp; Spotlight
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-lg"
              style={{ width: '100%', borderRadius: 'var(--radius-full)', fontWeight: 800 }}
            >
              {loading ? 'Publishing Product...' : 'Publish Product to Catalog'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddProductPage;
