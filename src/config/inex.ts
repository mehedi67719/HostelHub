import dotenv from "dotenv"
import path from "path"

dotenv.config({
    path:path.join(process.cwd(),'.env')
})

const config={
    port:process.env.PORT,
    node_env:process.env.NODE_ENV || "development",
    client_url:process.env.CLIENT_URL || "http://localhost:3000",
    connection_string:process.env.DATABASE_URL as string,
    jwt_secret:process.env.JWT_SECRET as string,
    jwt_refresh_secret:(process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET) as string,
    access_token_expires_in:process.env.ACCESS_TOKEN_EXPIRES_IN || "15m",
    refresh_token_expires_in:process.env.REFRESH_TOKEN_EXPIRES_IN || "7d",
    google_client_id:process.env.GOOGLE_CLIENT_ID as string,
    stripe_secret_key:process.env.STRIPE_SECRET_KEY as string,
    stripe_webhook_secret:process.env.STRIPE_WEBHOOK_SECRET as string
}

export default config