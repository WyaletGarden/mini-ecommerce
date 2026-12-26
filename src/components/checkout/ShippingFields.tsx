import type { UseFormReturn } from 'react-hook-form'
import Input from '@/components/ui/Input'
import type { ShippingInfo } from '@/schemas/checkout.schema'

export default function ShippingFields({ form }: { form: UseFormReturn<ShippingInfo> }) {
  const {
    register,
    formState: { errors },
  } = form
  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-600">
        All fields are required. Use sample details for this demo.
      </p>
      {Object.keys(errors).length > 0 && (
        <p role="alert" className="text-sm font-medium text-red-700">
          Please correct the highlighted fields.
        </p>
      )}
      <Input
        label="Full name"
        autoComplete="shipping name"
        required
        {...register('fullName')}
        error={errors.fullName?.message}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Email"
          type="email"
          autoComplete="shipping email"
          required
          {...register('email')}
          error={errors.email?.message}
        />
        <Input
          label="Phone number"
          type="tel"
          autoComplete="shipping tel"
          required
          {...register('phone')}
          error={errors.phone?.message}
        />
      </div>
      <div className="grid gap-1.5">
        <label htmlFor="shipping-address" className="text-sm font-medium text-slate-800">
          Shipping address <span aria-hidden="true">*</span>
        </label>
        <textarea
          id="shipping-address"
          rows={3}
          autoComplete="shipping street-address"
          required
          {...register('address')}
          aria-invalid={errors.address ? true : undefined}
          aria-describedby={errors.address ? 'address-error' : undefined}
          className={`min-h-24 w-full rounded-lg border px-3 py-2 text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 ${errors.address ? 'border-red-600' : 'border-slate-300'}`}
        />
        {errors.address && (
          <p id="address-error" className="text-sm font-medium text-red-700">
            {errors.address.message}
          </p>
        )}
      </div>
    </div>
  )
}
