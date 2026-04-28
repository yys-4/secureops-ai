CREATE DATABASE IF NOT EXISTS secureops_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE secureops_db;

CREATE TABLE IF NOT EXISTS scada_events (
  id VARCHAR(36) PRIMARY KEY,
  device_id VARCHAR(100) NOT NULL,
  device_type ENUM('SCADA','PLC','HMI','RTU','IED','IoT_Sensor') NOT NULL,
  event_type VARCHAR(100) NOT NULL,
  severity ENUM('CRITICAL','HIGH','MEDIUM','LOW','INFO') NOT NULL,
  source_ip VARCHAR(45),
  destination_ip VARCHAR(45),
  protocol VARCHAR(50),
  description TEXT,
  raw_payload JSON,
  site VARCHAR(100) DEFAULT 'Site-Jakarta',
  is_acknowledged BOOLEAN DEFAULT FALSE,
  acknowledged_by VARCHAR(100),
  acknowledged_at DATETIME,
  sent_to_azure BOOLEAN DEFAULT FALSE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_severity (severity),
  INDEX idx_created_at (created_at),
  INDEX idx_device_id (device_id)
);

CREATE TABLE IF NOT EXISTS compliance_analyses (
  id VARCHAR(36) PRIMARY KEY,
  event_id VARCHAR(36) NOT NULL,
  threat_summary TEXT NOT NULL,
  regulations_violated JSON NOT NULL,
  risk_score INT NOT NULL CHECK (risk_score BETWEEN 0 AND 100),
  recommended_actions JSON NOT NULL,
  ai_model_used VARCHAR(100) DEFAULT 'gpt-4o-mini',
  analysis_duration_ms INT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (event_id) REFERENCES scada_events(id) ON DELETE CASCADE,
  INDEX idx_event_id (event_id),
  INDEX idx_risk_score (risk_score)
);

CREATE TABLE IF NOT EXISTS compliance_reports (
  id VARCHAR(36) PRIMARY KEY,
  report_type ENUM('DAILY','WEEKLY','INCIDENT') NOT NULL,
  period_start DATETIME NOT NULL,
  period_end DATETIME NOT NULL,
  total_events INT DEFAULT 0,
  critical_events INT DEFAULT 0,
  compliance_score INT CHECK (compliance_score BETWEEN 0 AND 100),
  regulations_checked JSON,
  summary_markdown TEXT,
  generated_by VARCHAR(100) DEFAULT 'AI Auto-Generator',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_period (period_start, period_end)
);
