import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ProductCard from "./ProductCard";

const baseProduct = {
  image: "https://example.com/headphones.jpg",
  name: "Studio Wireless Headphones",
  description: "Active noise cancellation with 40-hour battery life.",
  price: 149.99,
  originalPrice: 199.99,
  rating: 4.7,
  reviewCount: 312,
};

describe("ProductCard", () => {
  it("renders product details, pricing, discount badge, and rating", () => {
    render(<ProductCard {...baseProduct} />);

    expect(
      screen.getByRole("article", { name: baseProduct.name })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: baseProduct.name })
    ).toHaveAttribute("src", baseProduct.image);
    expect(screen.getByText(baseProduct.name)).toBeInTheDocument();
    expect(screen.getByText(baseProduct.description)).toBeInTheDocument();
    expect(screen.getByText("$149.99")).toBeInTheDocument();
    expect(screen.getByText("$199.99")).toBeInTheDocument();
    expect(screen.getByLabelText("25% off")).toHaveTextContent("-25%");
    expect(
      screen.getByLabelText("Rated 4.7 out of 5 from 312 reviews")
    ).toBeInTheDocument();
  });

  it("uses custom discountPercent and omits original price when not discounted", () => {
    render(
      <ProductCard
        name="Minimalist Desk Lamp"
        price={59}
        discountPercent={10}
        rating={4.2}
      />
    );

    expect(screen.getByText("$59.00")).toBeInTheDocument();
    expect(screen.getByLabelText("10% off")).toHaveTextContent("-10%");
    expect(screen.getByRole("img", { name: /No image available/i })).toBeInTheDocument();
  });

  it("falls back to placeholder when image fails to load", () => {
    render(<ProductCard {...baseProduct} />);
    const img = screen.getByRole("img", { name: baseProduct.name });

    fireEvent.error(img);

    expect(
      screen.getByRole("img", { name: `No image available for ${baseProduct.name}` })
    ).toBeInTheDocument();
  });

  it("invokes onAddToCart when clicking Add to Cart while in stock", async () => {
    const user = userEvent.setup();
    const handleAddToCart = jest.fn();

    render(<ProductCard {...baseProduct} onAddToCart={handleAddToCart} />);

    const addButton = screen.getByRole("button", {
      name: `Add to Cart - ${baseProduct.name}`,
    });

    await user.click(addButton);
    expect(handleAddToCart).toHaveBeenCalledTimes(1);
    expect(handleAddToCart).toHaveBeenCalledWith({
      name: baseProduct.name,
      price: baseProduct.price,
      originalPrice: baseProduct.originalPrice,
    });
  });

  it("disables Add to Cart and shows Out of Stock badge when unavailable", async () => {
    const user = userEvent.setup();
    const handleAddToCart = jest.fn();

    render(
      <ProductCard
        {...baseProduct}
        inStock={false}
        onAddToCart={handleAddToCart}
      />
    );

    const card = screen.getByRole("article", { name: baseProduct.name });
    expect(card).toHaveClass("ui-product-card--out-of-stock");
    expect(screen.queryByLabelText("25% off")).not.toBeInTheDocument();

    const button = screen.getByRole("button", {
      name: `${baseProduct.name} is Out of Stock`,
    });
    expect(button).toBeDisabled();

    await user.click(button);
    expect(handleAddToCart).not.toHaveBeenCalled();
  });

  it("shows loading state on Add to Cart button when addingToCart is true", () => {
    render(<ProductCard {...baseProduct} addingToCart />);

    const button = screen.getByRole("button", {
      name: `Add to Cart - ${baseProduct.name}`,
    });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveTextContent("Adding...");
  });
});
