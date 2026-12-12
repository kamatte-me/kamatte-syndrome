import {
  type AnyRoute,
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router';
import { render } from '@testing-library/react';

type RenderRouteOptions = {
  path: string;
  loaderData?: unknown;
  initialLocation?: string;
};

export async function renderRoute(
  route: AnyRoute,
  { path, loaderData, initialLocation = path }: RenderRouteOptions,
) {
  const rootRoute = createRootRoute();

  route.update({
    id: path,
    path,
    getParentRoute: () => rootRoute,
    loader: () => loaderData,
  } as Parameters<AnyRoute['update']>[0]);

  const router = createRouter({
    routeTree: rootRoute.addChildren([route]),
    history: createMemoryHistory({ initialEntries: [initialLocation] }),
  });

  await router.load();

  return { ...render(<RouterProvider router={router} />), router };
}
