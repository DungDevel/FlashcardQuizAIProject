import Header from "./Header";
import Footer from "./Footer";
import { Outlet } from "react-router";

export function BaseTemplates() { 
    return (
        <>
        <Header/>
        <Outlet/>           
        <Footer/>
        </>
    )
  }
