import {
  type AnyRoute,
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router';
import { render } from '@testing-library/react';

type RenderRouteOptions<TRoute extends AnyRoute> = {
  path: string;
  loaderData?: TRoute['types']['loaderData'];
  initialLocation?: string;
};

export async function renderRoute<TRoute extends AnyRoute>(
  route: TRoute,
  { path, loaderData, initialLocation = path }: RenderRouteOptions<TRoute>,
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
