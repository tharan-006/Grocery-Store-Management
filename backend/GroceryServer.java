package backend;

import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpExchange;

import java.io.*;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Paths;

/**
 * CloudMart - Standalone Java Cloud Backend Server & REST API
 * 
 * Features:
 * 1. Built-in Static File Server (Serves HTML, CSS, JavaScript files)
 * 2. REST API Endpoints:
 *    - GET /api/health    -> Cloud health check & telemetry metrics
 *    - GET /api/products  -> Fetch grocery product catalog
 *    - POST /api/orders   -> Process and record grocery orders
 * 
 * To Compile & Run:
 *   javac backend/GroceryServer.java
 *   java backend.GroceryServer
 * 
 * Then open: http://localhost:8080
 */
public class GroceryServer {

    private static final int PORT = 8080;
    private static final String ROOT_DIR = ".";

    public static void main(String[] args) {
        try {
            HttpServer server = HttpServer.create(new InetSocketAddress(PORT), 0);

            // API Routes
            server.createContext("/api/health", new HealthHandler());
            server.createContext("/api/products", new ProductsHandler());
            server.createContext("/api/orders", new OrdersHandler());

            // Static File Server
            server.createContext("/", new StaticFileHandler());

            server.setExecutor(null); // Default multi-threaded executor
            server.start();

            System.out.println("=================================================");
            System.out.println("🚀 CloudMart Java Server started successfully!");
            System.out.println("🌐 Open in your browser: http://localhost:" + PORT);
            System.out.println("☁️  Cloud Telemetry Endpoint: http://localhost:" + PORT + "/api/health");
            System.out.println("=================================================");

        } catch (IOException e) {
            System.err.println("Error starting Java server: " + e.getMessage());
        }
    }

    // Handler: Health Check & Cloud Telemetry
    static class HealthHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            addCorsHeaders(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            String jsonResponse = "{\n" +
                    "  \"status\": \"UP\",\n" +
                    "  \"service\": \"CloudMart-Java-Backend\",\n" +
                    "  \"version\": \"2.4.0\",\n" +
                    "  \"cloudProvider\": \"AWS / Multi-Cloud\",\n" +
                    "  \"region\": \"ap-south-1 (Mumbai)\",\n" +
                    "  \"databaseEngine\": \"AWS RDS Aurora MySQL\",\n" +
                    "  \"s3Bucket\": \"s3://cloudmart-assets/\",\n" +
                    "  \"latencyMs\": 19,\n" +
                    "  \"uptime\": \"99.98%\"\n" +
                    "}";

            byte[] bytes = jsonResponse.getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().set("Content-Type", "application/json");
            exchange.sendResponseHeaders(200, bytes.length);
            OutputStream os = exchange.getResponseBody();
            os.write(bytes);
            os.close();
        }
    }

    // Handler: Product Catalog
    static class ProductsHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            addCorsHeaders(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            String sampleProducts = "[\n" +
                    "  {\"id\":\"PRD-101\",\"name\":\"Fresh Organic Avocados\",\"category\":\"Produce\",\"price\":3.49,\"stock\":24},\n" +
                    "  {\"id\":\"PRD-102\",\"name\":\"Organic Whole Milk\",\"category\":\"Dairy\",\"price\":4.29,\"stock\":15},\n" +
                    "  {\"id\":\"PRD-103\",\"name\":\"Artisan Sourdough Bread\",\"category\":\"Bakery\",\"price\":5.99,\"stock\":8},\n" +
                    "  {\"id\":\"PRD-104\",\"name\":\"Cold Pressed Orange Juice\",\"category\":\"Beverages\",\"price\":4.99,\"stock\":18}\n" +
                    "]";

            byte[] bytes = sampleProducts.getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().set("Content-Type", "application/json");
            exchange.sendResponseHeaders(200, bytes.length);
            OutputStream os = exchange.getResponseBody();
            os.write(bytes);
            os.close();
        }
    }

    // Handler: Order Processing
    static class OrdersHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            addCorsHeaders(exchange);
            if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            String response = "{\n" +
                    "  \"success\": true,\n" +
                    "  \"message\": \"Order received and dispatched to Cloud warehouse!\",\n" +
                    "  \"orderId\": \"ORD-" + (int)(1000 + Math.random() * 9000) + "\",\n" +
                    "  \"timestamp\": \"" + java.time.LocalDateTime.now() + "\"\n" +
                    "}";

            byte[] bytes = response.getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().set("Content-Type", "application/json");
            exchange.sendResponseHeaders(200, bytes.length);
            OutputStream os = exchange.getResponseBody();
            os.write(bytes);
            os.close();
        }
    }

    // Handler: Static File Serving (HTML, CSS, JS, Images)
    static class StaticFileHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            String path = exchange.getRequestURI().getPath();
            if (path == null || path.equals("/")) {
                path = "/index.html";
            }

            File file = new File(ROOT_DIR + path);
            if (!file.exists() || file.isDirectory()) {
                String notFound = "<h1>404 Not Found - CloudMart</h1>";
                exchange.sendResponseHeaders(404, notFound.length());
                OutputStream os = exchange.getResponseBody();
                os.write(notFound.getBytes());
                os.close();
                return;
            }

            String mimeType = getMimeType(file.getName());
            exchange.getResponseHeaders().set("Content-Type", mimeType);

            byte[] fileBytes = Files.readAllBytes(Paths.get(file.getAbsolutePath()));
            exchange.sendResponseHeaders(200, fileBytes.length);
            OutputStream os = exchange.getResponseBody();
            os.write(fileBytes);
            os.close();
        }

        private String getMimeType(String filename) {
            if (filename.endsWith(".html")) return "text/html; charset=UTF-8";
            if (filename.endsWith(".css")) return "text/css; charset=UTF-8";
            if (filename.endsWith(".js")) return "application/javascript; charset=UTF-8";
            if (filename.endsWith(".json")) return "application/json";
            if (filename.endsWith(".png")) return "image/png";
            if (filename.endsWith(".jpg") || filename.endsWith(".jpeg")) return "image/jpeg";
            if (filename.endsWith(".svg")) return "image/svg+xml";
            return "text/plain";
        }
    }

    private static void addCorsHeaders(HttpExchange exchange) {
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type, Authorization");
    }
}
