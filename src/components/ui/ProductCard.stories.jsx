import { fn } from "storybook/test";
import ProductCard from "./ProductCard";

const createProductArtwork = (title, subtitle, accent, bgStart, bgEnd) => {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bgStart}" />
          <stop offset="100%" stop-color="${bgEnd}" />
        </linearGradient>
        <radialGradient id="glow" cx="72%" cy="28%" r="55%">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.5" />
          <stop offset="100%" stop-color="${accent}" stop-opacity="0" />
        </radialGradient>
      </defs>
      <rect width="640" height="480" fill="url(#bg)" />
      <rect width="640" height="480" fill="url(#glow)" />
      <circle cx="480" cy="145" r="95" fill="none" stroke="${accent}" stroke-opacity="0.35" stroke-width="2" />
      <circle cx="480" cy="145" r="140" fill="none" stroke="#ffffff" stroke-opacity="0.1" stroke-width="1.5" />
      <rect x="44" y="330" width="130" height="6" rx="3" fill="${accent}" />
      <text x="44" y="382" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="38" font-weight="800">${title}</text>
      <text x="44" y="420" fill="#d0d2e2" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="500">${subtitle}</text>
    </svg>
  `.trim();

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

const sampleImages = {
  headphones: createProductArtwork("STUDIO ANC", "Wireless Reference Headphones", "#e50914", "#151520", "#261621"),
  soundbar: createProductArtwork("DOLBY BAR", "4K Spatial Soundbar System", "#8b42c4", "#12131e", "#20172d"),
  projector: createProductArtwork("CINE BEAM", "HDR10+ Portable Projector", "#ff5962", "#141824", "#281a22"),
  remote: createProductArtwork("VOICE PRO", "Backlit Smart Cinema Remote", "#ffd166", "#16161d", "#24201a"),
};

const meta = {
  title: "Design System/ProductCard",
  component: ProductCard,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: [
          "A responsive commerce card displaying product media, title, concise description, pricing with optional original price strikethrough, discount badge, rating pill, stock status overlay, and an Add to Cart button powered by the library's `Button` component.",
          "",
          "### Accessibility",
          "- Uses semantic `<article>` labeled by the product name.",
          "- Screen-reader-only prefixes clarify current vs. original (`<del>`) prices.",
          "- Image fallback placeholder exposes a descriptive `role=\"img\"` label when media is unavailable.",
          "- Star rating communicates `Rated X out of 5` and review count via `aria-label`.",
          "- Out-of-stock state disables the action button and announces unavailability clearly.",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    image: {
      control: "text",
      description: "URL or data URI for the product image.",
    },
    imageAlt: {
      control: "text",
      description: "Accessible alt text (defaults to `name`).",
    },
    name: {
      control: "text",
      description: "Product display title.",
    },
    description: {
      control: "text",
      description: "Brief product description (clamped to 2 lines).",
    },
    price: {
      control: { type: "number", min: 0, step: 0.01 },
      description: "Current selling price.",
    },
    originalPrice: {
      control: { type: "number", min: 0, step: 0.01 },
      description: "Optional pre-discount price shown with strikethrough.",
    },
    currency: {
      control: "select",
      options: ["$", "€", "£", "₹"],
      description: "Currency symbol prefix.",
      table: { defaultValue: { summary: "$" } },
    },
    discountPercent: {
      control: { type: "number", min: 0, max: 99, step: 1 },
      description: "Override discount badge percentage (auto-computed when omitted).",
    },
    rating: {
      control: { type: "range", min: 0, max: 5, step: 0.1 },
      description: "Average rating out of 5.",
    },
    reviewCount: {
      control: { type: "number", min: 0, step: 1 },
      description: "Optional review count shown beside rating.",
    },
    inStock: {
      control: "boolean",
      description: "Controls availability overlay and Add to Cart button state.",
      table: { defaultValue: { summary: "true" } },
    },
    addingToCart: {
      control: "boolean",
      description: "Shows loading state on Add to Cart button.",
      table: { defaultValue: { summary: "false" } },
    },
    addToCartLabel: {
      control: "text",
      description: "Custom action button label.",
      table: { defaultValue: { summary: "Add to Cart" } },
    },
    outOfStockLabel: {
      control: "text",
      description: "Custom label when unavailable.",
      table: { defaultValue: { summary: "Out of Stock" } },
    },
    onAddToCart: { action: "added-to-cart" },
  },
  args: {
    image: sampleImages.headphones,
    name: "Studio Wireless Headphones",
    description: "Adaptive noise cancellation, spatial cinema audio, and 40-hour battery life.",
    price: 149.99,
    originalPrice: 199.99,
    currency: "$",
    rating: 4.8,
    reviewCount: 312,
    inStock: true,
    addingToCart: false,
    addToCartLabel: "Add to Cart",
    outOfStockLabel: "Out of Stock",
    onAddToCart: fn(),
  },
};

export default meta;

export const Default = {};

export const NoDiscount = {
  args: {
    image: sampleImages.remote,
    name: "Backlit Voice Remote Pro",
    description: "Ergonomic aluminum remote with instant watchlist shortcut keys.",
    price: 39.0,
    originalPrice: undefined,
    rating: 4.5,
    reviewCount: 84,
  },
};

export const CustomDiscountBadge = {
  args: {
    image: sampleImages.soundbar,
    name: "Dolby Atmos 4K Soundbar",
    description: "Room-filling surround acoustics tuned for home theater enthusiasts.",
    price: 279.0,
    originalPrice: 399.0,
    discountPercent: 30,
    rating: 4.9,
    reviewCount: 540,
  },
};

export const OutOfStock = {
  args: {
    image: sampleImages.projector,
    name: "CineBeam HDR10+ Projector",
    description: "Ultra-bright portable projector delivering 120-inch cinema visuals.",
    price: 549.0,
    originalPrice: 649.0,
    rating: 4.7,
    reviewCount: 129,
    inStock: false,
  },
};

export const AddingToCart = {
  args: {
    addingToCart: true,
  },
};

export const MissingImageFallback = {
  args: {
    image: "",
    name: "Limited Edition Collector Box",
    description: "Includes steelbook artwork and digital soundtrack download.",
    price: 89.99,
    originalPrice: 119.99,
    rating: 4.6,
    reviewCount: 41,
  },
};

export const ResponsiveGrid = {
  parameters: {
    layout: "padded",
    docs: {
      description: {
        story: "Demonstrates consistent card alignment and responsive behavior across multiple product states.",
      },
    },
  },
  render: (args) => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
        gap: "24px",
        maxWidth: "1060px",
        margin: "0 auto",
      }}
    >
      <ProductCard
        {...args}
        image={sampleImages.headphones}
        name="Studio Wireless Headphones"
        description="Adaptive noise cancellation and 40-hour battery life."
        price={149.99}
        originalPrice={199.99}
        rating={4.8}
        reviewCount={312}
      />
      <ProductCard
        {...args}
        image={sampleImages.soundbar}
        name="Dolby Atmos 4K Soundbar"
        description="Spatial theater audio with wireless subwoofer support."
        price={279.0}
        originalPrice={349.0}
        rating={4.9}
        reviewCount={540}
      />
      <ProductCard
        {...args}
        image={sampleImages.projector}
        name="CineBeam HDR10+ Projector"
        description="Compact 120-inch projection with instant autofocus."
        price={549.0}
        originalPrice={649.0}
        rating={4.7}
        reviewCount={129}
        inStock={false}
      />
    </div>
  ),
};
