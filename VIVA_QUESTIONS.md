# 🎓 TOP 20 CLOUD COMPUTING VIVA QUESTIONS & ANSWERS
### Tailored for: CloudMart – Grocery Store Management System

---

### Q1: What makes CloudMart a "Cloud Computing" project rather than just a web project?
**Answer:** CloudMart incorporates core cloud architectural patterns:
1. **Decoupled Architecture:** Separation of static assets (AWS S3 Object Storage) from transactional databases (AWS RDS MySQL) and business logic (REST Server).
2. **Elastic Containerization:** Packaged with `Dockerfile` and `docker-compose.yml` for rapid horizontal scaling on cloud clusters.
3. **Telemetry & Observability:** Live monitoring of DB query latencies, uptime percentages, and distributed cloud regions (`ap-south-1`).

---

### Q2: What is the difference between AWS S3 (Object Storage) and AWS EBS (Block Storage)? Why use S3 for grocery images?
**Answer:** 
- **AWS S3 (Simple Storage Service):** Stores unstructured data (images, videos, PDFs) as objects with unique URLs, accessible globally over HTTP/HTTPS with 99.999999999% (11 9's) durability. Perfect for product photos.
- **AWS EBS (Elastic Block Store):** Virtual hard disk attached to a single EC2 instance for OS/file system storage. It does not provide direct public web URLs for individual files.

---

### Q3: What is the difference between IaaS, PaaS, and SaaS? Give examples for your project.
**Answer:**
- **IaaS (Infrastructure as a Service):** AWS EC2, Virtual Machines where we manage the OS and runtime.
- **PaaS (Platform as a Service):** AWS Elastic Beanstalk, Heroku, or Render where we only deploy code/containers and the platform manages servers and scaling.
- **SaaS (Software as a Service):** CloudMart itself delivered as an end-user cloud grocery application.

---

### Q4: How does containerization (Docker) help in cloud deployment?
**Answer:** Docker packages the application code, Java runtime, libraries, and configurations into an isolated container image. This eliminates the "it works on my machine" problem, ensures identical execution across local development and cloud production, and enables instant auto-scaling within seconds.

---

### Q5: What is Multi-AZ (Availability Zone) deployment in Cloud Computing?
**Answer:** Multi-AZ means deploying redundant copies of our database and compute instances across physically separate data centers within a single geographic region (e.g., `ap-south-1a` and `ap-south-1b`). If one data center experiences a power outage or disaster, traffic automatically fails over to the standby AZ with zero downtime.

---

### Q6: How does Load Balancing work in a cloud grocery application?
**Answer:** An Application Load Balancer (ALB) sits in front of multiple instances of CloudMart. When hundreds of users shop simultaneously during flash sales, the ALB distributes incoming HTTP/HTTPS traffic evenly using algorithms like Round Robin or Least Outstanding Requests, preventing any single server from crashing.

---

### Q7: What is horizontal scaling vs. vertical scaling?
**Answer:**
- **Vertical Scaling (Scaling Up):** Adding more CPU/RAM to an existing single server instance. Limited by physical hardware boundaries and requires downtime.
- **Horizontal Scaling (Scaling Out):** Adding more identical server/container instances behind a load balancer. Virtually unlimited scaling and zero downtime.

---

### Q8: What database model is best suited for a Grocery Store Management System?
**Answer:** A hybrid approach:
- **Relational (AWS RDS / Aurora MySQL):** For orders, stock balances, and financial checkout transactions where ACID compliance (Atomicity, Consistency, Isolation, Durability) is non-negotiable to prevent selling items that are out of stock.
- **NoSQL (DynamoDB / MongoDB):** For product catalogs, dynamic tags, and user session shopping carts where schemas vary.

---

### Q9: What is Serverless Computing? Could CloudMart run serverless?
**Answer:** In Serverless (e.g., AWS Lambda), developers run code in response to events without provisioning or managing servers. You only pay for execution time in milliseconds. CloudMart's order processing and checkout endpoints can be executed as AWS Lambda functions triggered via AWS API Gateway.

---

### Q10: How do you secure data in the cloud for this project?
**Answer:**
1. **In-Transit Encryption:** HTTPS / TLS 1.3 for all client-to-server and API communication.
2. **At-Rest Encryption:** AES-256 encryption on AWS S3 buckets and RDS database disks.
3. **Identity & Access Management (IAM):** Least-privilege IAM roles and JWT tokens for admin authorization.

---

### Q11: What is Cloud Latency and what factors affect it?
**Answer:** Latency is the time delay (in milliseconds) for a packet of data to travel from the user's browser to the cloud server and return. It is influenced by geographical distance, network hops, CDN caching efficiency, database query indexing, and server load.

---

### Q12: What role does a CDN (Content Delivery Network) like AWS CloudFront play?
**Answer:** CloudFront caches static HTML, CSS, JavaScript, and product images at edge locations close to users worldwide. When a customer loads CloudMart, assets are fetched from a local edge cache instead of querying the origin server, drastically reducing load time.

---

### Q13: What is Auto-Scaling and how is it configured?
**Answer:** Auto-Scaling automatically adjusts the number of active container/server instances based on predefined cloud metrics (e.g., CPU utilization $> 70\%$ or request count per target). If traffic surges, new instances spawn automatically; when traffic drops, excess instances terminate to save cost.

---

### Q14: What is the significance of the "Promo Code" and dynamic discount in your cart logic?
**Answer:** The promo engine demonstrates client-side business logic validation synchronized with server-side transaction totals, verifying coupon rules (`CLOUD10`) and computing tax dynamically prior to submitting the payload to the cloud database.

---

### Q15: Explain how the low-stock alert mechanism works in CloudMart.
**Answer:** When an order is finalized, the system computes remaining inventory in the cloud database. If `stock <= 5`, the product is flagged with a warning state (`stock-pill low`) and pushed to the Admin dashboard's Low Stock Alert counter for rapid replenishment.

---

### Q16: What is Cloud Watch / Cloud Monitoring?
**Answer:** AWS CloudWatch is a monitoring and observability service that collects metrics, logs, and system events. In CloudMart, it monitors API throughput, error rates (HTTP 5xx), database latency, and storage consumption.

---

### Q17: What happens if two users buy the last item at the exact same time (Concurrency)?
**Answer:** To handle concurrency in the cloud:
1. **Database Row-Level Locking (`SELECT ... FOR UPDATE`):** Locks the specific product row during transaction execution.
2. **Optimistic Locking:** Uses a version number column; if another transaction modified the row in the interim, the second transaction is rolled back with an "Out of stock" notice.

---

### Q18: What is the difference between Public, Private, and Hybrid Cloud?
**Answer:**
- **Public Cloud:** Infrastructure owned and operated by third-party providers (AWS, Azure, GCP), shared across multiple tenants over the internet.
- **Private Cloud:** Cloud infrastructure dedicated exclusively to a single organization, hosted on-premise or by a third party.
- **Hybrid Cloud:** Combines private on-premise infrastructure with public cloud services for sensitive data and burst capacity.

---

### Q19: Why did you build the backend in Java?
**Answer:** Java is an enterprise standard for high-concurrency cloud backend systems, known for robust multi-threading, type safety, extensive cloud SDK support (AWS Java SDK), and high throughput under high request loads.

---

### Q20: How would you deploy this project to the cloud in production?
**Answer:**
1. Build the Docker image: `docker build -t cloudmart:v2 .`
2. Push image to Amazon Elastic Container Registry (ECR).
3. Deploy onto Amazon Elastic Container Service (ECS Fargate) behind an Application Load Balancer.
4. Connect to Amazon RDS MySQL for database and Amazon S3 for media storage.
