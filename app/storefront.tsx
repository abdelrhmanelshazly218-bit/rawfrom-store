'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { joinNewsletter } from './newsletter'

const products = [
  { id: 'hood', name: 'The Void Hoodie', type: 'Hoodies', price: 2450, colors: ['Washed Black', 'Graphite'], material: '460 GSM brushed cotton fleece', description: 'A weighty, dropped-shoulder hoodie with a double-layer hood, deep kangaroo pocket and a dry, lived-in finish. Cut wide through the body with a slightly cropped hem.', measure: 'Chest width', widths: [60, 63, 66, 69] },
  { id: 'cargo', name: 'The Structure Cargo', type: 'Bottoms', price: 2890, colors: ['Black', 'Charcoal'], material: 'Heavy cotton twill', description: 'A wide-leg cargo with articulated knees, concealed flap pockets and an adjustable hem. The dense twill holds its shape without restricting movement.', measure: 'Waist width', widths: [38, 41, 44, 47] },
  { id: 'tee', name: 'The Static Tee', type: 'Tees', price: 1190, colors: ['Bone', 'Ash'], material: '260 GSM compact cotton jersey', description: 'A boxy tee in tightly knit jersey, finished with a substantial ribbed collar and dropped shoulders. Designed to sit away from the body and keep its shape.', measure: 'Chest width', widths: [56, 59, 62, 65] },
] as const
const sizes = ['S', 'M', 'L', 'XL']
const angles = ['front', 'back', 'detail']
const filters = ['All pieces', 'Hoodies', 'Bottoms', 'Tees']
const links = [['Shop', '/shop'], ['Collections', '/#drop'], ['Lookbook', '/#lookbook'], ['About', '/#about']]
type Product = (typeof products)[number]
type Panel = 'search' | 'wishlist' | 'bag' | 'menu' | 'shipping' | 'returns' | 'contact' | 'checkout' | null
type Item = { product: Product; size: string; color: string; qty: number }
type Glyph = 'search' | 'bag' | 'heart' | 'arrow' | 'diagonal' | 'down' | 'close' | 'menu' | 'plus' | 'minus' | 'mark'

function Icon({ name, filled = false }: { name: Glyph; filled?: boolean }) {
  const paths: Record<Glyph, React.ReactNode> = {
    search: <><circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/></>,
    bag: <><path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></>,
    heart: <path d="M20.5 8.7c0 4.1-8.5 9.2-8.5 9.2S3.5 12.8 3.5 8.7A4.4 4.4 0 0 1 12 7.1a4.4 4.4 0 0 1 8.5 1.6Z"/>,
    arrow: <path d="M3 12h17m-6-6 6 6-6 6"/>, diagonal: <path d="M5 19 19 5M7 5h12v12"/>,
    down: <path d="M12 3v17m-6-6 6 6 6-6"/>, close: <path d="m6 6 12 12M18 6 6 18"/>, menu: <path d="M4 8h16M4 16h16"/>,
    plus: <path d="M5 12h14M12 5v14"/>, minus: <path d="M5 12h14"/>, mark: <path d="m3 19 7-14m-1 14 7-14m-1 14 7-14"/>,
  }
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth={name === 'mark' ? 2.2 : 1.5} fill={filled ? 'currentColor' : 'none'}>{paths[name]}</svg>
}

function Photo({ src, alt = '', className = '', hero = false }: { src: string; alt?: string; className?: string; hero?: boolean }) {
  const [failed, setFailed] = useState(false)
  return failed ? <div role="img" aria-label={alt || 'Image unavailable'} className={`grid place-items-center bg-neutral-800 text-paper ${className}`}><Icon name="mark" /></div>
    : <Image src={`/rawform/${src}.webp`} width={src === 'hero' || src === 'look' ? 1536 : 422} height={src === 'hero' || src === 'look' ? 864 : 337} sizes={src === 'hero' || src === 'look' ? '100vw' : '(min-width: 1024px) 40vw, 90vw'} alt={alt} className={className} loading={hero ? 'eager' : 'lazy'} fetchPriority={hero ? 'high' : undefined} onError={() => setFailed(true)} />
}

const meta = 'font-mono text-sm uppercase tracking-[.12em]'
const icon = 'relative inline-grid size-11 shrink-0 cursor-pointer place-items-center transition-colors hover:bg-white/10'
const rule = 'border-white/15'
const action = 'inline-flex min-h-12 cursor-pointer items-center justify-between gap-5 bg-paper px-5 text-sm font-bold uppercase tracking-[.09em] text-ink transition-colors hover:bg-[#cecece] disabled:cursor-not-allowed disabled:bg-[#b7b7b7]'
const reveal = 'motion-safe:[animation:editorial-reveal_linear_both] motion-safe:[animation-timeline:view()] motion-safe:[animation-range:entry_0%_cover_24%]'
const money = (value: number) => `EGP ${new Intl.NumberFormat('en-EG').format(value)}`
const unavailable: Record<string, Record<string, string[]>> = { hood: { Graphite: ['XL'] }, cargo: { Black: ['S'], Charcoal: ['S', 'XL'] }, tee: { Ash: ['M', 'L', 'XL'] } }
const available = (p: Product, color: string, size: string) => sizes.includes(size) && p.colors.some(c => c === color) && !unavailable[p.id]?.[color]?.includes(size)
const storageKey = 'rawform-preview-v1'
const selectStyle = 'min-h-11 min-w-0 border border-[#666] bg-surface px-3 text-sm'

function Newsletter() {
  const [message, action, pending] = useActionState(joinNewsletter, '')
  return <section className="bg-surface"><div className="mx-auto grid max-w-[1800px] gap-7 px-5 py-14 sm:px-9 lg:grid-cols-2 lg:items-center lg:px-[5%]">
    <div><p className={`${meta} mb-2 text-silver`}>04 / The mailing list</p><h2 className="font-display text-6xl font-extrabold leading-none">RAWFORM DISPATCH.</h2><p className="mt-3 text-sm text-accent">Campaign notes and future drop announcements.</p></div>
    <form action={action}><label htmlFor="newsletter-email" className="mb-2 block text-sm">Email address</label><div className="flex"><input id="newsletter-email" name="email" type="email" required maxLength={254} autoComplete="email" className="min-w-0 flex-1 border border-[#777] bg-ink px-3" placeholder="you@example.com"/><button className={actionStyle} disabled={pending}>{pending ? 'Joining…' : 'Join the list'}<Icon name="diagonal"/></button></div><p className="mt-2 text-sm text-accent" role="status">{message || 'By joining, you agree to receive RAWFORM email updates.'}</p></form>
  </div></section>
}
const actionStyle = action


function Wordmark() {
  return <span className="inline-flex items-start whitespace-nowrap font-sans text-[26px] font-black leading-none tracking-[-.095em]">RAWFORM<span className="ml-1.5 mt-0.5 text-[12px] tracking-normal">®️</span></span>
}

export default function Storefront({ view = 'home', productId }: { view?: 'home' | 'shop' | 'product'; productId?: string }) {
  const [panel, setPanel] = useState<Panel>(null)
  const [filter, setFilter] = useState(filters[0])
  const [query, setQuery] = useState('')
  const [shopQuery, setShopQuery] = useState('')
  const [sizeFilter, setSizeFilter] = useState('')
  const [stock, setStock] = useState('any')
  const [sort, setSort] = useState('featured')
  const [quantity, setQuantity] = useState(1)
  const [feedback, setFeedback] = useState('')
  const [loaded, setLoaded] = useState(false)
  const [wish, setWish] = useState<string[]>([])
  const [bag, setBag] = useState<Item[]>([])
  const selected = products.find(p => p.id === productId) ?? products[0]
  const [size, setSize] = useState('')
  const [color, setColor] = useState<string>(selected.colors[0])
  const [angle, setAngle] = useState(0)
  const [guide, setGuide] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const panelTitle = useRef<HTMLHeadingElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const count = bag.reduce((sum, item) => sum + item.qty, 0)
  const total = bag.reduce((sum, item) => sum + item.qty * item.product.price, 0)
  const visible = products.filter(product => {
    const variants = product.colors.flatMap(c => (sizeFilter ? [sizeFilter] : sizes).map(s => available(product, c, s)))
    return (filter === filters[0] || product.type === filter)
      && `${product.name} ${product.type} ${product.colors.join(' ')}`.toLowerCase().includes(shopQuery.trim().toLowerCase())
      && (stock === 'unavailable' ? variants.includes(false) : stock === 'available' || sizeFilter ? variants.includes(true) : true)
  }).sort((a, b) => sort === 'low' ? a.price - b.price : sort === 'high' ? b.price - a.price : sort === 'new' ? products.indexOf(b) - products.indexOf(a) : sort === 'best' ? ['cargo','hood','tee'].indexOf(a.id) - ['cargo','hood','tee'].indexOf(b.id) : 0)

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) || '{}')
      if (Array.isArray(stored.wish)) setWish(products.filter(p => stored.wish.includes(p.id)).map(p => p.id))
      if (Array.isArray(stored.bag)) setBag(stored.bag.flatMap((row: Partial<{ id: string; size: string; color: string; qty: number }> | null) => {
        const product = products.find(p => p.id === row?.id)
        return product && row?.size && row.color && typeof row.qty === 'number' && Number.isInteger(row.qty) && row.qty > 0 && available(product, row.color, row.size) ? [{ product, size: row.size, color: row.color, qty: Math.min(99, row.qty) }] : []
      }))
    } catch { /* blocked or invalid storage */ }
    setLoaded(true)
  }, [])
  useEffect(() => {
    if (!loaded) return
    try { localStorage.setItem(storageKey, JSON.stringify({ wish, bag: bag.map(({ product, ...item }) => ({ id: product.id, ...item })) })) } catch { /* browser storage unavailable */ }
  }, [loaded, wish, bag])
  const results = products.filter(product => `${product.name} ${product.type} ${product.colors.join(' ')}`.toLowerCase().includes(query.trim().toLowerCase()))

  useEffect(() => {
    const node = dialog.current
    if (panel) {
      if (!node?.open) node?.showModal()
      if (panel === 'search') search.current?.focus()
      else panelTitle.current?.focus()
    } else if (node?.open) node.close()
  }, [panel])

  function toggle(product: Product) {
    setWish(list => list.includes(product.id) ? list.filter(id => id !== product.id) : [...list, product.id])
  }
  function change(product: Product, itemSize: string, itemColor: string, amount: number) {
    if (!available(product, itemColor, itemSize)) return
    setBag(items => {
      const match = items.find(item => item.product.id === product.id && item.size === itemSize && item.color === itemColor)
      return match ? items.map(item => item === match ? { ...item, qty: Math.min(99, item.qty + amount) } : item).filter(item => item.qty > 0)
        : amount > 0 ? [...items, { product, size: itemSize, color: itemColor, qty: amount }] : items
    })
  }

  function cards(list: readonly Product[]) { return list.map(product => <article key={product.id} className={`relative min-w-0 ${reveal}`}>
            <Link href={`/products/${product.id}`} className="group block w-full cursor-pointer text-left">
              <div className="relative aspect-[5/5.4] overflow-hidden bg-[#676767]">
                <Photo src={`${product.id}-front`} alt={`${product.name}, front view`} className="size-full object-cover"/>
                <Photo src={`${product.id}-back`} className="absolute inset-0 size-full object-cover opacity-0 transition-[opacity,scale] duration-500 group-hover:scale-[1.025] group-hover:opacity-100 group-focus-visible:opacity-100"/>
                <span aria-hidden="true" className="absolute bottom-3 right-3 grid size-11 place-items-center border border-white/50 bg-ink text-paper"><Icon name="diagonal"/></span>
              </div>
              <div className="flex items-baseline justify-between gap-3 pt-4"><h3 className="text-lg font-bold">{product.name}</h3><span className="font-mono text-sm">{money(product.price)}</span></div>
              <p className="mt-1 text-sm text-silver">{product.colors[0]} · {sizes.filter(s => product.colors.some(c => available(product, c, s))).join(" / ")}</p>
            </Link>
            <button className={`${icon} absolute! right-3 top-3 border border-white/50 bg-ink hover:bg-neutral-700`} aria-label={`Save ${product.name} to wishlist`} aria-pressed={wish.includes(product.id)} onClick={() => toggle(product)}><Icon name="heart" filled={wish.includes(product.id)}/></button>
          </article>) }

  return <div id="top" className="min-h-screen bg-ink text-paper">
    <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-paper focus:p-3 focus:text-ink">Skip to collection</a>
    <header className={`border-b ${rule} bg-[#0b0b0b]`}>
      <div className="mx-auto grid h-[72px] max-w-[1800px] grid-cols-[1fr_auto] items-center px-4 sm:px-8 lg:grid-cols-[1fr_auto_1fr] lg:px-12">
        <Link href="/" aria-label="RAWFORM home" className="inline-flex min-h-11 w-fit items-center"><Wordmark /></Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-9 lg:flex">{links.map(([label, href], i) => <Link href={href} key={href} className={`${meta} inline-flex min-h-11 items-center gap-2 hover:text-white hover:underline hover:underline-offset-4`}>
          {i === 0 && <span className="size-1.5 bg-paper" />}{label}</Link>)}</nav>
        <div className="flex items-center justify-self-end">
          <button className={icon} aria-label="Search" onClick={() => { setQuery(''); setPanel('search') }}><Icon name="search"/></button>
          <button className={`${icon} hidden! sm:inline-grid!`} aria-label={`Wishlist (${wish.length})`} onClick={() => setPanel('wishlist')}><Icon name="heart" filled={wish.length > 0}/></button>
          <button className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 px-2 hover:bg-white/10" aria-label={`Bag (${count})`} onClick={() => { setFeedback(''); setPanel('bag') }}><Icon name="bag"/><span className="font-mono text-sm" aria-hidden="true">{String(count).padStart(2, '0')}</span></button>
          <button className={`${icon} lg:hidden!`} aria-label="Open menu" onClick={() => setPanel('menu')}><Icon name="menu"/></button>
        </div>
      </div>
    </header>

    <main id="content" className="motion-safe:animate-enter">
      {view === 'home' && <>
      <section aria-labelledby="hero-title" className="relative isolate flex min-h-[max(560px,calc(100svh-115px))] flex-col justify-center overflow-hidden bg-neutral-900">
        <Photo src="hero" hero className="absolute inset-0 -z-20 size-full object-cover object-[63%_center] sm:object-[58%_center]" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#080808d9_0%,#08080860_52%,transparent_85%),linear-gradient(0deg,#080808c9_0%,transparent_35%)]"/>
        <div className="mx-auto w-full max-w-[1800px] px-5 pb-24 pt-20 motion-safe:animate-enter sm:px-9 lg:px-[5%]">
          <div className={`${meta} mb-5 flex w-fit items-center gap-3 text-paper`}><span className="inline-block h-px w-7 bg-silver"/> DROP 01 <span className="text-silver">/</span> THE FIRST FORM</div>
          <h1 id="hero-title" className="font-display text-[clamp(4.35rem,10vw,10rem)] font-extrabold uppercase leading-[.79] tracking-[-.025em]">NOT MADE<br/><span className="text-accent">TO FIT IN.</span></h1>
          <p className="my-6 max-w-[330px] text-sm leading-6 text-paper sm:my-7 sm:text-base">Independent streetwear. Built for those who move on their own terms.</p>
          <a href="#drop" className={action}>Discover the drop <Icon name="diagonal"/></a>
        </div>
        <div className={`${meta} absolute inset-x-5 bottom-5 flex items-center justify-between gap-4 border-t ${rule} pt-2.5 sm:inset-x-9 lg:inset-x-[5%]`}>
          <a href="#drop" className="inline-flex min-h-11 items-center gap-2 hover:underline"><Icon name="down"/> Scroll to explore</a><span className="hidden sm:block">Campaign 01 / Frame 001</span><span aria-hidden="true"><Icon name="mark"/></span>
        </div>
      </section>

      <div className={`${meta} flex min-h-11 flex-wrap items-center justify-between gap-2 bg-accent px-5 py-2 font-medium text-ink sm:px-9 lg:px-[5%]`}><span>RAWFORM®️ STUDIOS</span><span className="hidden sm:inline">Independent by design</span><span>Series 01 / Campaign</span></div>
      </>}

      {view !== 'product' &&
      <section id="drop" className="mx-auto max-w-[1800px] px-5 py-14 sm:px-9 md:py-20 lg:px-[5%]" aria-labelledby="drop-title">
        <div className={`flex flex-wrap items-end justify-between gap-5 border-b ${rule} pb-6`}>
          <div><p className={`${meta} mb-3 text-silver`}>{view === 'shop' ? 'RAWFORM / Shop' : '01 / The First Form'}</p><h1 id="drop-title" className="font-display text-[clamp(4.6rem,9vw,8rem)] font-extrabold leading-[.8] tracking-[-.025em]">{view === 'shop' ? 'SHOP' : 'DROP 01'}</h1><p className="mt-4 text-sm text-silver">Sample catalog · Prices and availability are for preview only.</p></div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter collection">{filters.map(option => <button key={option} onClick={() => setFilter(option)} aria-pressed={filter === option} className={`min-h-11 cursor-pointer border px-3 text-sm font-semibold transition-colors ${filter === option ? 'border-paper bg-paper text-ink' : 'border-[#6d6d6d] hover:border-paper'}`}>{option}</button>)}</div>
        </div>
        {view === 'shop' && <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <input className={selectStyle} type="search" aria-label="Search shop" placeholder="Search pieces" value={shopQuery} onChange={e => setShopQuery(e.target.value)}/>
          <select className={selectStyle} aria-label="Filter by size" value={sizeFilter} onChange={e => setSizeFilter(e.target.value)}><option value="">All sizes</option>{sizes.map(s => <option key={s}>{s}</option>)}</select>
          <select className={selectStyle} aria-label="Availability" value={stock} onChange={e => setStock(e.target.value)}><option value="any">All availability</option><option value="available">Available variants</option><option value="unavailable">Has unavailable variants</option></select>
          <select className={selectStyle} aria-label="Sort products" value={sort} onChange={e => setSort(e.target.value)}><option value="featured">Featured</option><option value="new">New arrivals (sample)</option><option value="best">Best sellers (sample)</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select>
        </div>}
        {view === 'shop' && <p role="status" className="mt-5 text-sm text-silver">{visible.length} {visible.length === 1 ? 'piece' : 'pieces'}{visible.length === 0 ? ' match these filters.' : ''}</p>}
        <div className="mt-6 grid grid-cols-1 gap-x-4 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {cards(visible)}
        </div>
        {view === 'home' && <Link href="/shop" className={`${action} mt-8`}>View the shop <Icon name="diagonal"/></Link>}
      </section>}

      {view === 'home' && <>
      <section id="lookbook" aria-labelledby="look-title" className="relative isolate flex min-h-[520px] items-end overflow-hidden bg-neutral-800 lg:min-h-[650px]">
        <Photo src="look" alt="Two models in RAWFORM silhouettes beneath a concrete overpass" className="absolute inset-0 -z-20 size-full object-cover object-[55%_center]"/>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/35 to-transparent"/>
        <div className={`mx-auto flex w-full max-w-[1800px] flex-wrap items-end justify-between gap-6 px-5 pb-10 sm:px-9 lg:px-[5%] ${reveal}`}>
          <div><p className={`${meta} mb-3`}>02 / Field notes</p><h2 id="look-title" className="font-display text-[clamp(4.25rem,10vw,9rem)] font-extrabold leading-[.8] tracking-[-.025em]">LOOKBOOK</h2><p className="mt-4 text-sm text-paper">The First Form, photographed after hours.</p></div>
          <a href="#drop" className={action} onClick={() => setFilter(filters[0])}>Shop the looks <Icon name="diagonal"/></a>
        </div>
      </section>

      <section id="about" aria-labelledby="story-title" className="bg-paper text-ink">
        <div className={`mx-auto grid max-w-[1800px] items-end gap-8 px-5 py-16 sm:px-9 lg:grid-cols-[1.3fr_1fr] lg:px-[5%] lg:py-24 ${reveal}`}>
          <div><p className={`${meta} mb-4`}>03 / The manifesto</p><h2 id="story-title" className="font-display text-[clamp(3.8rem,8vw,8rem)] font-extrabold leading-[.82] tracking-[-.025em]">WEAR YOUR<br/>IDENTITY.</h2></div>
          <div className="max-w-md border-t border-ink/40 pt-5"><p className="text-base leading-7 sm:text-lg">RAWFORM started with a simple idea: clothes should make room for who you are, not tell you who to be. Drop 01 starts with three familiar pieces, then redraws them with heavier fabric, wider cuts, and fewer distractions.</p><p className={`${meta} mt-7 flex items-center gap-3 font-medium`}><Icon name="mark"/> RAWFORM®️ Studio</p></div>
        </div>
      </section>
      <Newsletter/>
      </>}
        {view === 'product' && <section className="mx-auto max-w-[1800px] px-5 py-12 sm:px-9 lg:px-[5%]"><Link href="/shop" className={`${meta} inline-flex min-h-11 items-center text-accent hover:underline`}>← Back to shop</Link><div className="mt-3 grid gap-8 md:grid-cols-[1.2fr_1fr] lg:gap-16">
          <div>
            <Photo key={`${selected.id}-${angle}`} src={`${selected.id}-${angles[angle]}`} alt={`${selected.name} — ${angles[angle]} view`} className={`aspect-[5/4] w-full bg-neutral-800 object-cover ${color !== selected.colors[0] ? selected.id === 'tee' ? 'brightness-80' : 'brightness-125' : ''}`}/>
            <div className="mt-2 grid grid-cols-3 gap-2" aria-label="Product image angles" role="group">{angles.map((view, i) => <button key={view} className={`min-h-11 cursor-pointer border px-1 text-sm capitalize ${angle === i ? 'border-paper bg-paper text-ink' : 'border-[#777] hover:border-paper'}`} aria-pressed={angle === i} onClick={() => setAngle(i)}>{view === 'detail' ? 'Close-up' : view}</button>)}</div>
            {color !== selected.colors[0] && <p className="mt-2 text-sm text-silver">Alternate color shown as a tonal preview.</p>}
          </div>
          <div>
            <p className={`${meta} mb-2 text-silver`}>Drop 01 / Sample product</p><h1 className="mb-4 font-display text-[clamp(3.2rem,6vw,6rem)] font-extrabold uppercase leading-[.85]">{selected.name}</h1><p className="font-mono text-lg">{money(selected.price)}</p>
            <p className="mt-2 text-sm font-semibold">Fabric: {selected.material} · 100% cotton (sample specification)</p><p className="mt-2 text-sm leading-6 text-silver">{selected.description}</p>
            <fieldset className="mt-4"><legend className="mb-1 text-sm font-bold">Color</legend><div className="flex flex-wrap gap-2">{selected.colors.map(option => <button key={option} onClick={() => { setColor(option); setSize(''); setFeedback('') }} aria-pressed={color === option} className={`min-h-11 cursor-pointer border px-3 text-sm ${color === option ? 'border-paper bg-paper text-ink' : 'border-[#777] hover:border-paper'}`}>{option}</button>)}</div></fieldset>
            <fieldset className="mt-3"><legend className="mb-1 text-sm font-bold">Size</legend><div className="flex flex-wrap gap-2">{sizes.map(option => <button key={option} disabled={!available(selected, color, option)} title={!available(selected, color, option) ? 'Unavailable in this color' : undefined} onClick={() => { setSize(option); setFeedback('') }} aria-pressed={size === option} className={`size-11 cursor-pointer border text-sm disabled:cursor-not-allowed disabled:text-silver disabled:line-through ${size === option ? 'border-paper bg-paper text-ink' : 'border-[#777] hover:border-paper'}`}>{option}</button>)}</div></fieldset>
            <button aria-expanded={guide} aria-controls="size-guide" className="flex min-h-11 cursor-pointer items-center gap-2 text-sm underline underline-offset-4" onClick={() => setGuide(!guide)}>Size guide <Icon name={guide ? 'minus' : 'plus'}/></button>
            <div id="size-guide" hidden={!guide} className="mb-4 text-sm"><p className="mb-2 text-silver">{selected.measure} in cm, measured flat.</p><table className="w-full table-fixed text-center"><thead><tr>{sizes.map(option => <th key={option} scope="col" className="border border-[#777] py-1">{option}</th>)}</tr></thead><tbody><tr>{selected.widths.map(width => <td key={width} className="border border-[#777] py-1">{width}</td>)}</tr></tbody></table></div>
            <div className="mb-4 flex items-center gap-3 text-sm"><span>Quantity</span><button className={icon} disabled={quantity <= 1} aria-label="Decrease quantity" onClick={() => setQuantity(quantity - 1)}><Icon name="minus"/></button><span aria-live="polite">{quantity}</span><button className={icon} disabled={quantity >= 99} aria-label="Increase quantity" onClick={() => setQuantity(quantity + 1)}><Icon name="plus"/></button></div>
            <div className="flex items-stretch gap-2"><button disabled={!size} className={`${action} flex-1`} onClick={() => { change(selected, size, color, quantity); setFeedback(`Added to bag: ${selected.name}, ${color} / ${size}.`); setPanel('bag') }}>{size ? 'Add to bag' : 'Select a size'}<Icon name="bag"/></button><button className={`${icon} h-auto border border-[#777]`} aria-label={`Save ${selected.name} to wishlist`} aria-pressed={wish.includes(selected.id)} onClick={() => toggle(selected)}><Icon name="heart" filled={wish.includes(selected.id)}/></button></div>
          </div>
        </div><h2 className="mt-16 mb-6 font-display text-5xl font-extrabold uppercase">Related pieces</h2><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{cards(products.filter(p => p.id !== selected.id))}</div></section>}
    </main>

    <footer className="mx-auto max-w-[1800px] px-5 pb-7 pt-10 sm:px-9 lg:px-[5%]">
      <div className="flex flex-wrap items-center justify-between gap-5 pb-7">
        <Link href="/" aria-label="RAWFORM home" className="inline-flex min-h-11 items-center"><Wordmark/></Link>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5">{links.map(([name, href]) => <Link key={href} href={href} className={`${meta} inline-flex min-h-11 items-center hover:underline`}>{name}</Link>)}</nav>
        <a href="#top" className={`${meta} inline-flex min-h-11 items-center gap-2 hover:underline`}>Back to top <Icon name="diagonal"/></a>
      </div>
      <div className="flex flex-wrap gap-x-6 pb-6 text-sm text-accent">{([['Contact','contact'],['Instagram','contact'],['Shipping policy','shipping'],['Returns policy','returns']] as const).map(([label, key]) => <button key={label} onClick={() => setPanel(key)} className="min-h-11 cursor-pointer hover:underline">{label}</button>)}</div>
      <div className={`flex flex-wrap justify-between gap-3 border-t ${rule} pt-6 font-mono text-sm text-silver`}><span>©️ {2026} RAWFORM®️</span><span>INDEPENDENT BY DESIGN.</span></div>
    </footer>

    <dialog ref={dialog} aria-labelledby="panel-title" onClose={() => setPanel(null)} onClick={event => { if (event.target === event.currentTarget) setPanel(null) }} className={`m-auto max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] overflow-auto border border-[#5e5e5e] bg-[#151515] text-paper backdrop:bg-black/75 sm:max-h-[calc(100dvh-3rem)] sm:w-[calc(100%-3rem)] ${panel === 'bag' ? 'my-0 ml-auto mr-0 h-dvh max-h-dvh sm:max-h-dvh w-full sm:w-full max-w-md max-w-[min(100%,28rem)]' : 'max-w-lg'}`}>
      <div key={panel} className={`p-4 sm:p-7 ${panel === 'bag' ? 'motion-safe:animate-drawer' : 'motion-safe:animate-enter'}`}>
        <div className={`mb-5 flex items-center justify-between gap-3 border-b ${rule} pb-3`}>
          <h2 ref={panelTitle} id="panel-title" tabIndex={-1} className="font-display text-4xl font-extrabold uppercase leading-none">{panel === 'bag' ? `Bag / ${count}` : panel}</h2>
          <button aria-label="Close dialog" className={icon} onClick={() => setPanel(null)}><Icon name="close"/></button>
        </div>
        {panel === 'menu' && <nav aria-label="Mobile navigation" className="grid">{links.map(([name, href]) => <Link key={href} href={href} onClick={() => setPanel(null)} className={`flex min-h-14 items-center justify-between border-b ${rule} text-lg font-bold`}>{name}<Icon name="diagonal"/></Link>)}<button onClick={() => setPanel('wishlist')} className="flex min-h-14 items-center justify-between text-lg font-bold">Wishlist ({wish.length})<Icon name="heart"/></button></nav>}
        {(panel === 'search' || panel === 'wishlist') && <>
          {panel === 'search' && <input type="search" ref={search} value={query} onChange={e => setQuery(e.target.value)} aria-label="Search by product, category, or color" placeholder="Search by product, category, or color" className="mb-3 min-h-12 w-full border border-[#777] bg-ink px-3 text-sm placeholder:text-silver"/>}
          {(panel === 'search' ? results : products.filter(p => wish.includes(p.id))).map(product => <div key={product.id} className={`flex items-center border-b ${rule}`}><Link href={`/products/${product.id}`} onClick={() => setPanel(null)} className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-2 text-left hover:bg-white/5"><Photo src={`${product.id}-front`} className="h-14 w-12 shrink-0 object-cover"/><span className="flex-1">{product.name}</span><span className="text-sm">{money(product.price)}</span></Link>{panel === 'wishlist' && <button className={icon} aria-label={`Remove ${product.name} from wishlist`} onClick={() => toggle(product)}><Icon name="close"/></button>}</div>)}
          {panel === 'search' && !results.length && <p role="status" className="py-3 text-sm text-silver">No pieces match your search.</p>}
          {panel === 'wishlist' && !wish.length && <p className="py-3 text-sm text-silver">Your wishlist is empty. Save a piece from Drop 01 to find it here.</p>}
        </>}
        {panel === 'shipping' && <p className="text-sm leading-6 text-accent">Shipping regions, fees, and delivery times have not been published. This preview does not ship physical orders.</p>}
        {panel === 'returns' && <p className="text-sm leading-6 text-accent">A returns policy has not been published. No purchases are made through this preview.</p>}
        {panel === 'contact' && <p className="text-sm leading-6 text-accent">RAWFORM’s official email and Instagram profile have not been provided.</p>}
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
          {feedback && <p role="status" className="mb-4 border-l-2 border-accent bg-card p-3 text-sm">{feedback}</p>}
          {!bag.length && <p className="mb-4 text-sm text-silver">Your bag is empty.</p>}
          {bag.map(({ product, size: itemSize, color: itemColor, qty }) => <div key={`${product.id}-${itemSize}-${itemColor}`} className={`flex flex-wrap items-center justify-between gap-2 border-b ${rule} py-2`}>
            <div className="flex items-center gap-3"><Photo src={`${product.id}-front`} alt={product.name} className="h-16 w-12 shrink-0 object-cover"/><div><p className="font-bold">{product.name}</p><p className="text-sm text-silver">{itemColor} / {itemSize} · {money(product.price * qty)}</p><button className="min-h-11 text-sm underline" onClick={() => change(product, itemSize, itemColor, -qty)}>Remove</button></div></div>
            <div className="flex items-center"><button aria-label={`Decrease quantity for ${product.name}, ${itemColor}, ${itemSize}`} className={icon} onClick={() => change(product, itemSize, itemColor, -1)}><Icon name="minus"/></button><span className="font-mono text-sm" aria-live="polite">{qty}</span><button aria-label={`Increase quantity for ${product.name}, ${itemColor}, ${itemSize}`} className={icon} onClick={() => change(product, itemSize, itemColor, 1)}><Icon name="plus"/></button></div>
          </div>)}
          {bag.length > 0 && <p className="mt-4 flex justify-between font-bold" aria-live="polite"><span>Subtotal</span><span>{money(total)}</span></p>}
          <p className="mt-4 text-sm text-silver">This is a demo storefront. Your bag and wishlist are saved in this browser. No live checkout or payment.</p>
          <button disabled={!bag.length} className={`${action} mt-4 w-full`} onClick={() => setPanel('checkout')}>Checkout <Icon name="arrow"/></button>
        </>}
      </div>
    </dialog>
  </div>
}
