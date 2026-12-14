import { FC, ReactNode } from "react";

import { Footer } from "@/ccc/components/Footer";
import { Header } from "@/ccc/components/Header";

interface IProps {
  children?: ReactNode;
}

export const MainLayout: FC<IProps> = ({ children }) => (
  <>
    <Header />
    <main id="main" className="flex flex-col flex-1">
      {children}
    </main>
    <Footer />
  </>
);
