import { render } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { createAppStore } from "../app/store";

export function renderWithProviders(
  ui,
  {
    preloadedState,
    store = createAppStore(preloadedState),
    route = "/",
    withRouter = true,
    ...renderOptions
  } = {}
) {
  function Wrapper({ children }) {
    const content = withRouter ? (
      <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
    ) : (
      children
    );

    return <Provider store={store}>{content}</Provider>;
  }

  return {
    store,
    ...render(ui, { wrapper: Wrapper, ...renderOptions }),
  };
}

export * from "@testing-library/react";
