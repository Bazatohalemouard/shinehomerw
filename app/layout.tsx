import type { Metadata } from 'next';
import './globals.css';
export const metadata:Metadata={title:'SHINE HOME LTD | Smart Home. Better Life.',description:'Shop quality home appliances, electronics and everyday home essentials in Rwanda. Prices in RWF. Contact SHINE HOME LTD.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
