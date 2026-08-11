import "./pageLoaderStyle.css";
import Image from "next/image";
import tbilisiumIcon from "@/app/assets/tbilisium-icon.png";

interface PageLoaderProps {
    children?: React.ReactNode;
}

export default function PageLoader({ children }: PageLoaderProps) {
    return (
        <>
            <div className="page-loader-overlay">
                <div className="loader-container">
                    <div className="spinner-ring" />
                    <Image
                        src={tbilisiumIcon}
                        alt="Loading..."
                        className="loader-logo"
                        width={40}
                        height={40}
                    />
                </div>
            </div>
            {children}
        </>
    );
}
