import type { UseFormReturn } from 'react-hook-form'
import Input from '@/components/ui/Input'
import type { ShippingInfo } from '@/schemas/checkout.schema'

export default function ShippingFields({ form }: { form: UseFormReturn<ShippingInfo> }) {
  const {
    register,
    formState: { errors },
  } = form
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        All fields are required. Use sample details for this demo.
      </p>
      {Object.keys(errors).length > 0 && (
        <p role="alert" className="text-sm font-medium text-danger">
          Please correct the highlighted fields.
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Full name"
          autoComplete="shipping name"
          required
          {...register('fullName')}
          error={errors.fullName?.message}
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
      <Input
        label="Email"
        type="email"
        autoComplete="shipping email"
        required
        {...register('email')}
        error={errors.email?.message}
      />
      <div className="grid gap-1.5">
        <label htmlFor="shipping-address" className="field-label">
          Shipping address{' '}
          <span aria-hidden="true" className="text-danger">
            *
          </span>
        </label>
        <textarea
          id="shipping-address"
          rows={3}
          autoComplete="shipping street-address"
          required
          {...register('address')}
          aria-invalid={errors.address ? true : undefined}
          aria-describedby={errors.address ? 'address-error' : undefined}
          className="field min-h-24 py-3"
        />
        {errors.address && (
          <p id="address-error" className="text-sm font-medium text-danger">
            {errors.address.message}
          </p>
        )}
      </div>
    </div>
  )
}
