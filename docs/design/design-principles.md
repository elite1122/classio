# Classio Restaurant Management System — Design Principles & Aesthetic Direction

**Status:** Phase 2 Deliverable  
**Date:** October 2026  
**Scope:** Core Visual Philosophy, Surface Hierarchy, and Experience Standards

---

## 1. Visual Identity & Brand Philosophy

The Classio aesthetic draws its visual DNA directly from the authentic Classio logo:
- The **Red Ninja Chef** symbolizes speed, culinary mastery, precision, and energy.
- The warm **Amber / Golden Orange** crescent evokes warmth, deliciousness, and hospitality.
- The **Obsidian Black / Charcoal** ground provides sleek modern contrast, sophistication, and focus.

### 1.1 Core Principles

#### 1. Appetizing & Warm, Not Gaudy
The customer interface must make food look irresistible. We use warm amber tones (`#F59E0B`) and deep culinary charcoal backgrounds (`#0B0B0B`), avoiding neon glows, generic gradients, or oversaturated surfaces. High-resolution photography of real dishes is heroed.

#### 2. Purpose-Built Ergonomics per Surface
Classio is not a single generic layout stretched across screens. Each user surface is designed for its specific physical operating environment:
- **Customer Web (Mobile-First)**: Thumb-friendly bottom sheets, sticky order bars, instant category filtering, low visual noise.
- **POS / Cashier (Touch-First & Speed-Critical)**: Large touch targets ($\ge 48\text{px}$), tactile feedback, sub-3-click billing, permanent order summary sidebar.
- **Kitchen Display System (Glanceable & High-Contrast)**: 10-foot legibility, timer color badges (Green $\to$ Yellow $\to$ Red), single-tap order progression, zero financial clutter.
- **Admin & Accounting (Data-Dense & Scannable)**: High-contrast data tables, tight information density, clear status pills, explicit destructive action confirmations.

#### 3. Bilingual Harmony (বাংলা & English)
Bengali text typically requires 15–25% more horizontal width and slightly more vertical line-height than English to prevent descender clipping (যেমন: র-কার, য-ফলা, হসন্ত). All UI containers, buttons, and typography scales are engineered to prevent layout wrapping or truncated text when switching languages.

#### 4. Absolute Operational Honesty
The UI never shows fake states, dead buttons, or misleading counters. Status indicators (Paid, Verification Pending, In Preparation, Ready) communicate true system state with clear labels, not color alone (supporting color-blind users).

#### 5. Restrained Motion
Animations are purposeful micro-interactions (e.g., cart badge bounce on item add, smooth modal enter/exit, badge pulse on ticket arrival). We eliminate heavy decorative animations that slow down low-spec POS tablets or busy cashier operations.
