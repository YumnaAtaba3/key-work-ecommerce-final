import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import { lazy, Suspense, useEffect } from "react";
import { CircularProgress, Box } from "@mui/material";
import { LayoutContainer } from "../shared/layouts/layout-container";
import AuthLayout from "../shared/layouts/Auth-layout";
import { AboutRoutes } from "../features/About/routes";
import { CartRoutes } from "../features/Cart/routes";
import { ContactRoutes } from "../features/Contact/routes";
import { CheckOutRoutes } from "../features/CheckOut/routes";
import { HomepageRoutes } from "../features/Home-page/routes/indesx";
import { authRoutes } from "../shared/layouts/Auth-layout/routes";
import { ProductsRoutes } from "../features/Products-page/routes";
import { ProductDetailsRoutes } from "../features/Product-details-page/routes";
import { WishlistRoutes } from "../features/Wish-list/routes";
import { useTheme } from "../theme/ThemeProvider";

const NotFoundPage = lazy(() => import("../shared/pages/Not-found-page"));

interface Props {
  children?: React.ReactNode | null;
}


function RedirectHandler() {
  const navigate = useNavigate();

  useEffect(() => {
    const redirect = sessionStorage.getItem("redirect");
    if (redirect) {
      sessionStorage.removeItem("redirect");
      navigate(redirect);
    }
  }, [navigate]);

  return null;
}

export function AppRouterProvider({ children }: Props) {
  const { theme } = useTheme();

  const allRoutes = [
    ...AboutRoutes,
    ...CartRoutes,
    ...ContactRoutes,
    ...CheckOutRoutes,
    ...HomepageRoutes,
    ...ProductsRoutes,
    ...ProductDetailsRoutes,
    ...WishlistRoutes,
  ];

  return (
    <Suspense
      fallback={
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          height="100vh"
          bgcolor={theme.primary1}
        >
          <CircularProgress sx={{ color: theme.Text1 }} />
        </Box>
      }
    >
      <BrowserRouter basename={import.meta.env.BASE_URL}>
      
        <RedirectHandler />

        <Routes>
          <Route path="/" element={<LayoutContainer />}>
            {children}

           
            {allRoutes.map((r) => (
              <Route key={r.path} {...r} />
            ))}

           
            <Route element={<AuthLayout />}>
              {authRoutes.map((r) => (
                <Route key={r.path} {...r} />
              ))}
            </Route>

            
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </Suspense>
  );
}
