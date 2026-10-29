import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { registerSchema } from '../schemas/authSchema';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { UserPlus } from 'lucide-react';

const RegisterPage = () => {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: 'pencari',
    },
  });

  const onSubmit = async ({ email, password, role }) => {
    try {
      setServerError('');
      setIsSubmitting(true);
      await signUp(email, password, role);
      navigate('/dashboard');
    } catch (error) {
      setServerError(error.message ?? 'Gagal mendaftar. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <div className="text-center">
          <UserPlus className="mx-auto h-10 w-10 text-blue-600" />
          <h1 className="mt-4 text-2xl font-bold text-gray-900">Buat Akun Baru</h1>
          <p className="mt-2 text-sm text-gray-500">
            Sudah punya akun?{' '}
            <Link to="/login" className="text-blue-600 hover:underline">
              Masuk di sini
            </Link>
          </p>
        </div>

        {serverError && (
          <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 flex flex-col gap-4">
          <Input
            label="Email"
            id="email"
            type="email"
            placeholder="nama@email.com"
            register={register('email')}
            error={errors.email?.message}
          />

          <Input
            label="Password"
            id="password"
            type="password"
            placeholder="Minimal 6 karakter"
            register={register('password')}
            error={errors.password?.message}
          />

          <Input
            label="Konfirmasi Password"
            id="confirmPassword"
            type="password"
            placeholder="Ulangi password"
            register={register('confirmPassword')}
            error={errors.confirmPassword?.message}
          />

          {/* Role selector */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="role" className="text-sm font-medium text-gray-700">
              Daftar sebagai
            </label>
            <select
              id="role"
              className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              {...register('role')}
            >
              <option value="pencari">Pencari (mencari barang hilang)</option>
              <option value="penemu">Penemu (melaporkan barang temuan)</option>
            </select>
            {errors.role && (
              <p className="text-xs text-red-600">{errors.role.message}</p>
            )}
          </div>

          <Button type="submit" disabled={isSubmitting} className="mt-2 w-full">
            {isSubmitting ? 'Memproses...' : 'Daftar'}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default RegisterPage;

