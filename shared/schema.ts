import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const datasets = pgTable("datasets", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  status: text("status").notNull().default('uploaded'), // uploaded, processing, completed
  createdAt: timestamp("created_at").defaultNow(),
});

export const predictions = pgTable("predictions", {
  id: serial("id").primaryKey(),
  datasetId: integer("dataset_id").notNull(),
  fraudCases: integer("fraud_cases").notNull(),
  validCases: integer("valid_cases").notNull(),
  totalTransactions: integer("total_transactions").notNull(),
  fraudReasoning: text("fraud_reasoning").notNull(),
  accuracy: text("accuracy").notNull(),
  precision: text("precision").notNull(),
  recall: text("recall").notNull(),
  f1Score: text("f1_score").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertDatasetSchema = createInsertSchema(datasets).omit({ id: true, createdAt: true });
export const insertPredictionSchema = createInsertSchema(predictions).omit({ id: true, createdAt: true });

export type Dataset = typeof datasets.$inferSelect;
export type InsertDataset = z.infer<typeof insertDatasetSchema>;

export type Prediction = typeof predictions.$inferSelect;
export type InsertPrediction = z.infer<typeof insertPredictionSchema>;

export type CreateDatasetRequest = InsertDataset;
export type RunPredictionRequest = { datasetId: number };
export type PredictionResponse = Prediction;
