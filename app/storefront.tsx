// ... existing code ...
        {panel === 'contact' && <p className="text-sm leading-6 text-accent">RAWFORMâ€™️s official email and Instagram profile have not been provided.</p>}
        {panel === 'checkout' && (
          <form
            className="grid gap-3"
            onSubmit={async (e) => {
              e.preventDefault()
              const formData = new FormData(e.currentTarget)
              const name = String(formData.get('name') || '')
              const phone = String(formData.get('phone') || '')
              const city = String(formData.get('city') || '')
              const address = String(formData.get('address') || '')
              const itemsText = bag
                .map(
                  ({ product, size: itemSize, color: itemColor, qty }) =>
                    `${product.name} (${itemColor} / ${itemSize}) x${qty}`
                )
                .join(', ')
              const orderTotal = money(total)

              try {
                const res = await fetch('/api/orders', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    name,
                    phone,
                    city,
                    address,
                    itemsText,
                    total: orderTotal,
                  }),
                })
                const data = await res.json().catch(() => ({}))
                if (data?.whatsappUrl) {
                  window.open(data.whatsappUrl, '_blank')
                } else {
                  const waPhone = process.env.NEXT_PUBLIC_WHATSAPP_PHONE || '201010433992'
                  const lines = [
                    'New RAWFORM Order',
                    `Name: ${name}`,
                    `Phone: ${phone}`,
                    `City: ${city}`,
                    `Address: ${address}`,
                    `Items: ${itemsText}`,
                    `Total: ${orderTotal}`,
                  ]
                  window.open(
                    `https://wa.me/${waPhone}?text=${encodeURIComponent(lines.join('\n'))}`,
                    '_blank'
                  )
                }
              } catch {
                const waPhone = process.env.NEXT_PUBLIC_WHATSAPP_PHONE || '201010433992'
                const lines = [
                  'New RAWFORM Order',
                  `Name: ${name}`,
                  `Phone: ${phone}`,
                  `City: ${city}`,
                  `Address: ${address}`,
                  `Items: ${itemsText}`,
                  `Total: ${orderTotal}`,
                ]
                window.open(
                  `https://wa.me/${waPhone}?text=${encodeURIComponent(lines.join('\n'))}`,
                  '_blank'
                )
              }
              setPanel(null)
            }}
          >
            <input
              name="name"
              required
              placeholder="Full Name / الاسم بالكامل"
              className="min-h-12 w-full border border-[#777] bg-ink px-3 text-sm placeholder:text-silver"
            />
            <input
              name="phone"
              type="tel"
              required
              placeholder="Phone Number / رقم الموبايل"
              className="min-h-12 w-full border border-[#777] bg-ink px-3 text-sm placeholder:text-silver"
            />
            <input
              name="city"
              required
              placeholder="City / المحافظة أو المدينة"
              className="min-h-12 w-full border border-[#777] bg-ink px-3 text-sm placeholder:text-silver"
            />
            <input
              name="address"
              required
              placeholder="Full Address / العنوان بالتفصيل"
              className="min-h-12 w-full border border-[#777] bg-ink px-3 text-sm placeholder:text-silver"
            />
            <p className="mt-2 flex justify-between text-sm font-bold">
              <span>Total</span>
              <span>{money(total)}</span>
            </p>
            <button type="submit" className={`${action} mt-2 w-full`}>
              Confirm Order on WhatsApp <Icon name="arrow" />
            </button>
            <button
              type="button"
              onClick={() => setPanel('bag')}
              className="min-h-11 w-full cursor-pointer border border-[#777] text-xs uppercase tracking-wider hover:border-paper"
            >
              Back to bag
            </button>
          </form>
        )}
        {panel === 'bag' && <>
// ... existing code ...
