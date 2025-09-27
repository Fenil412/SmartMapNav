import { sql } from "drizzle-orm";
import { pgTable, text, varchar, real, integer, timestamp, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Core navigation data structures for Smart Navigation System
export const nodes = pgTable("nodes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  name: text("name"),
  type: text("type").default("intersection"), // intersection, landmark, poi
  metadata: jsonb("metadata").default({}),
  createdAt: timestamp("created_at").defaultNow(),
});

export const edges = pgTable("edges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fromNodeId: varchar("from_node_id").notNull().references(() => nodes.id),
  toNodeId: varchar("to_node_id").notNull().references(() => nodes.id),
  weight: real("weight").notNull(), // travel time or distance
  distance: real("distance").notNull(),
  roadType: text("road_type").default("street"), // highway, street, path
  isActive: boolean("is_active").default(true),
  metadata: jsonb("metadata").default({}),
  createdAt: timestamp("created_at").defaultNow(),
});

export const dynamicEvents = pgTable("dynamic_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(), // traffic_jam, road_closure, construction
  affectedEdgeId: varchar("affected_edge_id").references(() => edges.id),
  affectedNodeId: varchar("affected_node_id").references(() => nodes.id),
  impactFactor: real("impact_factor").default(1.0), // multiplier for weight
  isActive: boolean("is_active").default(true),
  startTime: timestamp("start_time").defaultNow(),
  endTime: timestamp("end_time"),
  description: text("description"),
  metadata: jsonb("metadata").default({}),
});

export const routes = pgTable("routes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name"),
  algorithm: text("algorithm").notNull(), // dijkstra, astar, dstar_lite, ch
  startNodeId: varchar("start_node_id").notNull().references(() => nodes.id),
  endNodeId: varchar("end_node_id").notNull().references(() => nodes.id),
  pathNodes: jsonb("path_nodes").notNull(), // array of node IDs
  totalWeight: real("total_weight").notNull(),
  totalDistance: real("total_distance").notNull(),
  computationTime: integer("computation_time"), // milliseconds
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  metadata: jsonb("metadata").default({}),
});

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

// Insert schemas
export const insertNodeSchema = createInsertSchema(nodes).omit({ id: true, createdAt: true });
export const insertEdgeSchema = createInsertSchema(edges).omit({ id: true, createdAt: true });
export const insertDynamicEventSchema = createInsertSchema(dynamicEvents).omit({ id: true });
export const insertRouteSchema = createInsertSchema(routes).omit({ id: true, createdAt: true });
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

// Types
export type Node = typeof nodes.$inferSelect;
export type Edge = typeof edges.$inferSelect;
export type DynamicEvent = typeof dynamicEvents.$inferSelect;
export type Route = typeof routes.$inferSelect;
export type User = typeof users.$inferSelect;

export type InsertNode = z.infer<typeof insertNodeSchema>;
export type InsertEdge = z.infer<typeof insertEdgeSchema>;
export type InsertDynamicEvent = z.infer<typeof insertDynamicEventSchema>;
export type InsertRoute = z.infer<typeof insertRouteSchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;

// Algorithm-specific types for the Smart Navigation System
export interface PathfindingResult {
  path: string[]; // node IDs
  totalWeight: number;
  totalDistance: number;
  algorithm: string;
  computationTime: number;
  nodesVisited: number;
  pathFound: boolean;
}

export interface AlgorithmMetrics {
  algorithm: string;
  executionTime: number;
  nodesVisited: number;
  pathLength: number;
  memoryUsed: number;
}

export interface DynamicUpdate {
  type: 'edge_weight_changed' | 'node_blocked' | 'event_added' | 'event_removed';
  affectedElements: string[];
  newPath?: string[];
  recalculationTime?: number;
}

// Graph coordinate types for mapping
export interface Coordinates {
  lat: number;
  lng: number;
}

export interface GraphNode extends Coordinates {
  id: string;
  name?: string;
  type: 'intersection' | 'landmark' | 'poi';
}

export interface GraphEdge {
  id: string;
  from: string;
  to: string;
  weight: number;
  distance: number;
  roadType: 'highway' | 'street' | 'path';
  isActive: boolean;
}