import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Loader2, Save, Package } from 'lucide-react';

const productSchema = z.object({
  name: z.string().min(2, 'Name is too short'),
  description: z.string().min(10, 'Description should be more detailed'),
  price: z.string().regex(/^\d+(\.\d{1,2})?$/, 'Invalid price format'),
  category: z.string().min(2, 'Category is required'),
  imageUrl: z.string().url('Invalid image URL'),
  stock: z.number().min(0, 'Stock cannot be negative'),
});

type ProductFormValues = z.infer<typeof productSchema>;

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => Promise<void>;
  initialData?: any;
  title: string;
}

export const ProductModal = ({ isOpen, onClose, onSubmit, initialData, title }: ProductModalProps) => {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
  });

  useEffect(() => {
    if (initialData) {
      reset({
        ...initialData,
        stock: parseInt(initialData.stock.toString()) || 0
      });
    } else {
      reset({
        name: '',
        description: '',
        price: '',
        category: '',
        imageUrl: '',
        stock: 0
      });
    }
  }, [initialData, reset, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="glass-card w-full max-w-2xl overflow-hidden relative animate-in zoom-in-95 duration-300">
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-hologram-cyan/20">
              <Package className="w-5 h-5 text-hologram-cyan" />
            </div>
            <h2 className="text-xl font-black uppercase tracking-tighter">{title}</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2 md:col-span-2">
              <label className="text-xs font-black uppercase tracking-widest text-gray-500 ml-1">Product Name</label>
              <input
                {...register('name')}
                placeholder="E.g., Quantum X-1 Smartwatch"
                className="input-holographic w-full"
              />
              {errors.name && <p className="text-xs text-rose-500 ml-1">{errors.name.message}</p>}
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-xs font-black uppercase tracking-widest text-gray-500 ml-1">Description</label>
              <textarea
                {...register('description')}
                placeholder="Describe your product's premium features..."
                rows={3}
                className="input-holographic w-full resize-none"
              />
              {errors.description && <p className="text-xs text-rose-500 ml-1">{errors.description.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-gray-500 ml-1">Price ($)</label>
              <input
                {...register('price')}
                placeholder="0.00"
                className="input-holographic w-full"
              />
              {errors.price && <p className="text-xs text-rose-500 ml-1">{errors.price.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-gray-500 ml-1">Stock Level</label>
              <input
                {...register('stock', { valueAsNumber: true })}
                type="number"
                placeholder="0"
                className="input-holographic w-full"
              />
              {errors.stock && <p className="text-xs text-rose-500 ml-1">{errors.stock.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-gray-500 ml-1">Category</label>
              <select
                {...register('category')}
                className="input-holographic w-full bg-hologram-dark"
              >
                <option value="">Select Category</option>
                <option value="Accessories">Accessories</option>
                <option value="Smart Home">Smart Home</option>
                <option value="Wearables">Wearables</option>
                <option value="Lifestyle">Lifestyle</option>
                <option value="Hyper-Tech">Hyper-Tech</option>
              </select>
              {errors.category && <p className="text-xs text-rose-500 ml-1">{errors.category.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-gray-500 ml-1">Image URL</label>
              <input
                {...register('imageUrl')}
                placeholder="https://images.unsplash.com/..."
                className="input-holographic w-full"
              />
              {errors.imageUrl && <p className="text-xs text-rose-500 ml-1">{errors.imageUrl.message}</p>}
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 flex gap-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-4 rounded-2xl border border-white/10 font-bold hover:bg-white/5 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 btn-holographic py-4 font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2"
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {initialData ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
