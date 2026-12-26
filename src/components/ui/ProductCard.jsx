import { useState } from "react";
import PropTypes from "prop-types";
import { ImageOff, ShoppingCart, Star } from "lucide-react";
import Button from "./Button";
import "./ui.css";

/**
 * Formats a numeric currency amount safely to two decimal places.
 */
function formatPrice(amount, currency) {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric)) {
    return `${currency}0.00`;
  }
  return `${currency}${numeric.toFixed(2)}`;
}

/**
 * Reusable, responsive ProductCard component displaying product media, title,
 * description, pricing, optional discount badge, rating, stock state, and an
 * accessible Add to Cart action built on the library's Button component.
 */
export default function ProductCard({
  image,
  imageAlt,
  name,
  description,
  price,
  originalPrice,
  currency = "$",
  discountPercent,
  rating = 0,
  reviewCount,
  inStock = true,
  addingToCart = false,
  addToCartLabel = "Add to Cart",
  outOfStockLabel = "Out of Stock",
  onAddToCart,
  className = "",
}) {
  const [failedImageSrc, setFailedImageSrc] = useState(null);

  const showImage = Boolean(image) && failedImageSrc !== image;
  const numericPrice = Number(price);
  const numericOriginalPrice =
    originalPrice !== undefined && originalPrice !== null
      ? Number(originalPrice)
      : null;

  const hasDiscountPrice =
    numericOriginalPrice !== null &&
    Number.isFinite(numericOriginalPrice) &&
    Number.isFinite(numericPrice) &&
    numericOriginalPrice > numericPrice;

  const computedDiscount =
    typeof discountPercent === "number" && discountPercent > 0
      ? Math.round(discountPercent)
      : hasDiscountPrice
        ? Math.round(
            ((numericOriginalPrice - numericPrice) / numericOriginalPrice) * 100
          )
        : 0;

  const clampedRating = Math.min(5, Math.max(0, Number(rating) || 0));

  const cardClasses = [
    "ui-product-card",
    !inStock ? "ui-product-card--out-of-stock" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const handleAddToCart = () => {
    if (!inStock || addingToCart) return;
    onAddToCart?.({ name, price: numericPrice, originalPrice: numericOriginalPrice });
  };

  return (
    <article className={cardClasses} aria-label={name}>
      <div className="ui-product-media">
        {showImage ? (
          <img
            src={image}
            alt={imageAlt || name}
            className="ui-product-image"
            loading="lazy"
            onError={() => setFailedImageSrc(image)}
          />
        ) : (
          <div className="ui-product-placeholder" role="img" aria-label={`No image available for ${name}`}>
            <ImageOff size={28} aria-hidden="true" />
            <span>No Image</span>
          </div>
        )}

        {computedDiscount > 0 && inStock && (
          <span className="ui-product-badge-discount" aria-label={`${computedDiscount}% off`}>
            -{computedDiscount}%
          </span>
        )}

        {!inStock && (
          <div className="ui-product-oos-overlay">
            <span className="ui-product-badge-stock">{outOfStockLabel}</span>
          </div>
        )}

        <div
          className="ui-product-rating"
          aria-label={`Rated ${clampedRating.toFixed(1)} out of 5${
            typeof reviewCount === "number" ? ` from ${reviewCount} reviews` : ""
          }`}
        >
          <Star size={13} fill="currentColor" aria-hidden="true" />
          <span>{clampedRating.toFixed(1)}</span>
          {typeof reviewCount === "number" && (
            <span className="ui-product-review-count">({reviewCount})</span>
          )}
        </div>
      </div>

      <div className="ui-product-body">
        <h3 className="ui-product-title" title={name}>
          {name}
        </h3>

        {description && (
          <p className="ui-product-description">{description}</p>
        )}

        <div className="ui-product-pricing">
          <span className="ui-product-price">
            <span className="ui-sr-only">Current price: </span>
            {formatPrice(numericPrice, currency)}
          </span>

          {hasDiscountPrice && (
            <del className="ui-product-original-price">
              <span className="ui-sr-only">Original price: </span>
              {formatPrice(numericOriginalPrice, currency)}
            </del>
          )}
        </div>

        <div className="ui-product-footer">
          <Button
            variant={inStock ? "primary" : "secondary"}
            size="md"
            fullWidth
            disabled={!inStock}
            loading={addingToCart}
            loadingText="Adding..."
            leftIcon={inStock ? <ShoppingCart size={16} /> : null}
            onClick={handleAddToCart}
            aria-label={
              inStock ? `${addToCartLabel} - ${name}` : `${name} is ${outOfStockLabel}`
            }
          >
            {inStock ? addToCartLabel : outOfStockLabel}
          </Button>
        </div>
      </div>
    </article>
  );
}

ProductCard.propTypes = {
  /** Product image URL */
  image: PropTypes.string,
  /** Alternative text for the product image (defaults to product name) */
  imageAlt: PropTypes.string,
  /** Product display title */
  name: PropTypes.string.isRequired,
  /** Short product summary */
  description: PropTypes.string,
  /** Current selling price */
  price: PropTypes.number.isRequired,
  /** Original price before discount (enables strikethrough and auto discount %) */
  originalPrice: PropTypes.number,
  /** Currency symbol prefix */
  currency: PropTypes.string,
  /** Explicit discount percentage badge (auto-calculated if omitted) */
  discountPercent: PropTypes.number,
  /** Average customer rating between 0 and 5 */
  rating: PropTypes.number,
  /** Optional number of customer reviews */
  reviewCount: PropTypes.number,
  /** Availability state; disables Add to Cart and shows overlay when false */
  inStock: PropTypes.bool,
  /** Shows loading spinner on the Add to Cart button */
  addingToCart: PropTypes.bool,
  /** Label for the Add to Cart action button */
  addToCartLabel: PropTypes.string,
  /** Label shown when the product is unavailable */
  outOfStockLabel: PropTypes.string,
  /** Callback triggered when Add to Cart is clicked while in stock */
  onAddToCart: PropTypes.func,
  /** Additional CSS class names */
  className: PropTypes.string,
};
