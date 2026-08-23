# Career Knowledge Base (Career OS)

This repository is the single source of truth for my entire professional career and professional identity.

It stores comprehensive, structured, and AI-ready information about my background, education, skills, experience, projects, strengths, career goals, preferences, achievements, interests, and professional development.

The information stored here is intended to serve as the foundation for generating and maintaining all career-related materials, including:

- Resume / CV
- Portfolio
- LinkedIn profile
- Cover letters
- Job applications
- University applications
- Scholarship applications
- Interview preparation
- Personal website
- Professional biography
- Career plans
- Project and experience summaries
- Other professional documents and profiles

The Career OS should contain enough structured information that these outputs can be generated from the same underlying source without manually rewriting or maintaining the same information in multiple places.

## Rules

- **JSON files are the canonical source of truth.**
- **Markdown files contain detailed, human-readable documentation and context.**
- **Generated files must never be edited manually.**
- **Information should be stored once and reused across different outputs whenever possible.**
- **Changes to core career information should be made in the source data rather than directly in generated resumes, portfolios, or profiles.**
- **The structure should scale to decades of career growth.**
- **Past experience, current experience, and future goals should remain distinguishable.**
- **Projects, companies, roles, achievements, and other career information should be stored with enough context to allow AI systems to generate accurate, situation-specific outputs.**
- **The system should support different versions of professional materials for different purposes without changing the underlying source of truth.**
- **Information should be editable through the Career OS administration interface when required.**

## System Architecture

The Career OS is organized into three layers:

### 1. Source Data

Structured JSON containing the canonical career information.

This is the authoritative layer and should contain the actual data used by the system.

### 2. Human-Readable Knowledge

Markdown documentation providing detailed context, explanations, notes, and richer descriptions of the information stored in the source data.

### 3. Generated Outputs

Automatically generated career materials based on the source data, such as resumes, CVs, portfolio content, LinkedIn content, cover letters, applications, and other professional documents.

Generated outputs are derived from the source data and **must not become independent sources of truth**.

## Career OS Administration

The Career OS will eventually be connected to an administration interface where I can review, add, update, and manage my career information.

Changes made through the administration interface should update the underlying source data so that future generated materials automatically use the latest information.

The goal is to create a long-term **personal career operating system** that grows with my career rather than a collection of separate resumes and documents. 