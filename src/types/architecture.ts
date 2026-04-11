/**
 * Three-Layer Architecture Type Definitions
 * 
 * These interfaces enforce the three-layer architecture pattern
 * by defining clear contracts for each layer.
 */

// ============================================================
// Data Transfer Objects (DTOs)
// ============================================================

/**
 * Cat Image Data Transfer Object
 * Used to pass data between layers
 */
export interface CatImageDTO {
  id: string;
  tags: string[];
  created_at: string;
  url: string;
  mimetype: string;
}

/**
 * Cat Image Request DTO
 * Used when creating/updating cat images
 */
export interface CreateCatImageDTO {
  id: string;
  tags: string[];
  created_at: string;
  url: string;
  mimetype: string;
}

/**
 * MQTT Configuration
 * Used by Controller for MQTT operations
 */
export interface MQTTConfig {
  brokerUrl: string;
  clientId: string;
  username: string;
  password: string;
}

// ============================================================
// Repository Interface
// ============================================================

/**
 * IRepository defines the contract for Repository Layer
 * 
 * Only called by: Service Layer
 * Can call: Prisma ORM
 */
export interface IRepository {
  // Create operations
  createCatImage(catData: CreateCatImageDTO): Promise<CatImageDTO>;
  createSubCatImage(catData: CreateCatImageDTO): Promise<CatImageDTO>;

  // Read operations
  getCatImageByCategory(category: string): Promise<CatImageDTO[]>;
  getAllSubCatImages(): Promise<CatImageDTO[]>;

  // Clean up
  disconnect(): Promise<void>;
}

// ============================================================
// Service Interface
// ============================================================

/**
 * IService defines the contract for Service Layer
 * 
 * Only called by: Controller Layer
 * Can call: Repository Layer
 */
export interface IService {
  // Business operations
  insertCatImageFromAPI(): Promise<CatImageDTO>;
  insertSubCatImages(catImagesData: any): Promise<CatImageDTO[]>;
  getCatImageByCategory(category: string): Promise<CatImageDTO[]>;
  getAllSubCatImages(): Promise<CatImageDTO[]>;

  // Clean up
  disconnect(): Promise<void>;
}

// ============================================================
// Controller Interface
// ============================================================

/**
 * IController defines the contract for Controller Layer
 * 
 * Called by: Job Queue, API Routes, External Systems
 * Can call: Service Layer, External Systems (MQTT, etc.)
 */
export interface IController {
  // Simple operations
  insertCatImage(): Promise<void>;
  getCatImageByCategory(category: string): Promise<CatImageDTO[]>;
  getAllSubCatImages(): Promise<CatImageDTO[]>;

  // Complex operations with external systems
  testMQTT(): Promise<void>;
}

// ============================================================
// Layer-Specific Type Constraints
// ============================================================

/**
 * Ensures Controller only uses Service and external systems
 * (No direct Repository access!)
 */
export type ControllerDependencies = {
  service: IService;
  mqtt?: any; // External system
  redis?: any; // External system
};

/**
 * Ensures Service only uses Repository
 * (No MQTT, Redis, or Controller!)
 */
export type ServiceDependencies = {
  repository: IRepository;
};

/**
 * Ensures Repository only uses Prisma
 * (No Service, Controller, or other external systems!)
 */
export type RepositoryDependencies = {
  prisma: any; // Prisma client
};

// ============================================================
// Error Types for Each Layer
// ============================================================

/**
 * Repository Layer Errors
 */
export class RepositoryError extends Error {
  constructor(
    public operation: string,
    public table: string,
    message: string,
    public originalError?: Error
  ) {
    super(`Repository Error [${table}.${operation}]: ${message}`);
  }
}

/**
 * Service Layer Errors
 */
export class ServiceError extends Error {
  constructor(
    public operation: string,
    message: string,
    public cause?: Error
  ) {
    super(`Service Error [${operation}]: ${message}`);
  }
}

/**
 * Controller Layer Errors
 */
export class ControllerError extends Error {
  constructor(
    public action: string,
    message: string,
    public statusCode: number = 500,
    public cause?: Error
  ) {
    super(`Controller Error [${action}]: ${message}`);
  }
}

// ============================================================
// Validation Helpers
// ============================================================

/**
 * Validates Cat Image DTO
 */
export function validateCatImageDTO(data: any): data is CatImageDTO {
  return (
    typeof data.id === 'string' &&
    Array.isArray(data.tags) &&
    typeof data.created_at === 'string' &&
    typeof data.url === 'string' &&
    typeof data.mimetype === 'string'
  );
}

/**
 * Type guard for MQTT Config
 */
export function isValidMQTTConfig(config: any): config is MQTTConfig {
  return (
    typeof config.brokerUrl === 'string' &&
    typeof config.clientId === 'string' &&
    typeof config.username === 'string' &&
    typeof config.password === 'string'
  );
}

// ============================================================
// Usage Example
// ============================================================

/**
 * Example showing how to implement the interfaces correctly
 * 
 * class CatImageRepository implements IRepository {
 *   async createCatImage(data: CreateCatImageDTO): Promise<CatImageDTO> {
 *     // Only Prisma operations here
 *     return await this.prisma.catImage.create({ data });
 *   }
 * }
 * 
 * class CatImageService implements IService {
 *   constructor(private repository: IRepository) {}
 *   
 *   async insertCatImageFromAPI(): Promise<CatImageDTO> {
 *     // Only Repository calls here
 *     return await this.repository.createCatImage(data);
 *   }
 * }
 * 
 * class CatImageController implements IController {
 *   constructor(private service: IService) {}
 *   
 *   async insertCatImage(): Promise<void> {
 *     // Only Service calls here
 *     await this.service.insertCatImageFromAPI();
 *   }
 * }
 */
