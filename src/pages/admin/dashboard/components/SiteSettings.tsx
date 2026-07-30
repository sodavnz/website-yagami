import { useState, useEffect } from 'react';
import { supabase } from '../../../../lib/supabase';
import { uploadImage as uploadToR2 } from '../../../../lib/r2';

interface SiteSettingsProps {
  branchId: string | number;
}

export default function SiteSettings({ branchId }: SiteSettingsProps) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    id: '',
    profile_image: '',
    title: '',
    subtitle: '',
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    if (branchId) {
      loadSettings();
    }
  }, [branchId]);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('*')
        .eq('branch_id', branchId)
        .single();

      if (error && error.code !== 'PGRST116') throw error;

      if (data) {
        setSettings({
          id: data.id,
          profile_image: data.profile_image,
          title: data.title,
          subtitle: data.subtitle,
        });
        setImagePreview(data.profile_image);
      } else {
        // Nếu chưa có settings cho chi nhánh này, tạo mới
        setSettings({
          id: '',
          profile_image: '',
          title: '',
          subtitle: '',
        });
        setImagePreview('');
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadImage = async (file: File): Promise<string> => {
    return uploadToR2(file, 'profile');
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      let imageUrl = settings.profile_image;

      if (imageFile) {
        imageUrl = await uploadImage(imageFile);
      }

      if (settings.id) {
        // Update existing
        const { error } = await supabase
          .from('site_settings')
          .update({
            profile_image: imageUrl,
            title: settings.title,
            subtitle: settings.subtitle,
            updated_at: new Date().toISOString(),
          })
          .eq('id', settings.id);

        if (error) throw error;
      } else {
        // Insert new
        const { error } = await supabase
          .from('site_settings')
          .insert({
            branch_id: branchId,
            profile_image: imageUrl,
            title: settings.title,
            subtitle: settings.subtitle,
          });

        if (error) throw error;
      }

      setMessage({ type: 'success', text: 'Lưu thành công!' });
      setImageFile(null);
      await loadSettings();
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Có lỗi xảy ra' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-zinc-500 text-center py-8">Đang tải...</div>;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-zinc-100 mb-6">Cài đặt chung</h2>

      {message.text && (
        <div className={`p-4 rounded-lg text-sm font-medium ${
          message.type === 'success' 
            ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' 
            : 'bg-red-500/10 border border-red-500/20 text-red-400'
        }`}>
          {message.text}
        </div>
      )}

      {/* Profile Image */}
      <div>
        <label className="block text-zinc-300 text-sm font-medium mb-3">
          Ảnh đại diện (Logo)
        </label>
        <div className="flex items-center gap-6">
          <div className="w-32 h-32 bg-zinc-900 rounded-xl overflow-hidden border border-zinc-700 flex items-center justify-center p-4">
            <img
              src={imagePreview || 'https://via.placeholder.com/128'}
              alt="Preview"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="flex-1">
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
              id="image-upload"
            />
            <label
              htmlFor="image-upload"
              className="inline-block px-5 py-2.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg text-zinc-200 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              <i className="ri-upload-2-line mr-2"></i>
              Chọn ảnh mới
            </label>
            <p className="text-zinc-500 text-xs mt-2">
              Định dạng: JPG, PNG (khuyến nghị PNG trong suốt). Tối đa: 2MB
            </p>
          </div>
        </div>
      </div>

      {/* Title */}
      <div>
        <label className="block text-zinc-300 text-sm font-medium mb-2">
          Tiêu đề
        </label>
        <input
          type="text"
          value={settings.title}
          onChange={(e) => setSettings({ ...settings, title: e.target.value })}
          className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-3 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:border-red-500/40 transition-colors"
          placeholder="YAGAMI RẠCH SỎI"
        />
      </div>

      {/* Subtitle */}
      <div>
        <label className="block text-zinc-300 text-sm font-medium mb-2">
          Phụ đề
        </label>
        <input
          type="text"
          value={settings.subtitle}
          onChange={(e) => setSettings({ ...settings, subtitle: e.target.value })}
          className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-3 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:border-red-500/40 transition-colors"
          placeholder="Verified"
        />
      </div>

      {/* Save Button */}
      <div className="flex justify-end pt-4">
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
        >
          {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
        </button>
      </div>
    </div>
  );
}
