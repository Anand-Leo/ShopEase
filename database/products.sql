-- MySQL dump 10.13  Distrib 8.0.43, for Win64 (x86_64)
--
-- Host: localhost    Database: shopease_db
-- ------------------------------------------------------
-- Server version	8.0.43

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` (`id`, `category`, `description`, `featured`, `image_url`, `name`, `original_price`, `price`, `rating`, `stock`, `trending`, `gallery_images`) VALUES (1,'Electronics','Premium wireless headphones with immersive sound.',0x01,'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600','Studio Wireless Headphones',3999.00,2499.00,4.8,26,0x01,'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=600,https://images.unsplash.com/photo-1484704849700-f032a568e944?w=600'),(2,'Footwear','Comfortable everyday sneakers with a modern design.',0x01,'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600','Classic Sneakers',2999.00,1999.00,4.5,37,0x01,'https://images.unsplash.com/photo-1600269452121-4f2416e55c28?w=600,https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=600'),(3,'Accessories','Elegant wrist watch designed for everyday style.',0x01,'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600','Premium Wrist Watch',4999.00,3499.00,4.7,25,0x00,'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=600,https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=600'),(4,'Accessories','Stylish backpack for travel and daily use.',0x00,'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600','Urban Backpack',2199.00,1499.00,4.6,33,0x01,'https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=600,https://images.unsplash.com/photo-1581605405669-fcdf81165afa?w=600'),(5,'Fashion','Soft cotton fabric with a comfortable fit.',0x01,'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600','Classic Cotton T-Shirt',1299.00,799.00,4.4,50,0x00,'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600,https://images.unsplash.com/photo-1503341504425-f4d931c73058?w=600'),(6,'Accessories','Stylish sunglasses with UV protection.',0x00,'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600','Premium Sunglasses',1599.00,999.00,4.5,30,0x01,'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600,https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?w=600');
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-11 14:20:19
