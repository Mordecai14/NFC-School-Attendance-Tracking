# Graph Report - NFC-School-Attendance-Tracking  (2026-11-26)

## Corpus Check
- Corpus is ~49,932 words - fits in a single context window. You may not need a graph.

## Summary
- 683 nodes · 1125 edges · 44 communities (29 shown, 15 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 45 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Database Query Helpers
- Expo Core Modules
- Node.js Built-ins & Config
- Expo Router & React Native App Layout
- Project Constitution & Engineering Principles
- NFC Scan Screen UI Components
- Manual Search Modal Components
- Attendance History Screens
- Skill Registry Index
- Register Student Screen UI Components
- Architecture Decisions & Attendance Rules
- App Configuration & Adaptive Icons
- Student Registration Service
- Expo Package Dependencies
- React Native & Expo Extended Dependencies
- Attendance Service Core & Tests
- ESLint Configuration & Dev Dependencies
- Attendance Domain Models
- Attendance Recorder & Scanner Services
- Reset Project Scripts
- Attendance Scanner Hook & Types
- Animation & Reanimated Dependencies
- Splash Screen & Worklets Dependencies
- TypeScript Configuration
- Supabase School Access Migration Tests
- Package Scripts
- Attendance Storage Web
- Student Placeholder Avatar Asset
- Android Icon Foreground Asset
- React Logo Asset (2x)
- Expo Symbol SVG Asset
- Expo Grid Asset
- Expo Status Bar Dependency
- React Native NFC Manager Dependency
- React Native Safe Area Context Dependency
- PNPM Workspace Config
- Student Registration Web Storage
- Expo Logo Asset
- Logo Glow Asset

## God Nodes (most connected - your core abstractions)
1. `react-native` - 21 edges
2. `react` - 20 edges
3. `Skill Registry Document` - 18 edges
4. `expo` - 13 edges
5. `Decision 002: Regla de Asistencia Diaria` - 13 edges
6. `public.school_access` - 12 edges
7. `pg_temp.expect_rejection()` - 12 edges
8. `Supabase Schema (8 tables)` - 12 edges
9. `ThemedText()` - 11 edges
10. `ThemedView()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `Graphify Skill` --semantically_similar_to--> `Header with School Name & Status`  [INFERRED] [semantically similar]
  .atl/skill-registry.md → design/stitch/control-escolar-nfc/attendance-history.html
- `Principios de Ingeniería (7)` --semantically_similar_to--> `Architectural Priorities (5)`  [INFERRED] [semantically similar]
  AGENTS.md → docs/architecture.md
- `Lectura NFC según Pestaña Visible` --references--> `NFC Active Scan Zone (animated sensor indicator)`  [INFERRED]
  docs/bitacora.md → design/stitch/control-escolar-nfc/nfc-scan.html
- `01. Lectura de Pulseras NFC` --references--> `NFC Active Scan Zone (animated sensor indicator)`  [INFERRED]
  docs/roadmap.md → design/stitch/control-escolar-nfc/nfc-scan.html
- `setup()` --calls--> `createAttendanceRecorder()`  [EXTRACTED]
  tests/attendance.test.mjs → src/services/attendance-recorder.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **All Registered Skills** — atl_skill_registry_backlog, atl_skill_registry_chained_pr, atl_skill_registry_cognitive_doc_design, atl_skill_registry_go_testing, atl_skill_registry_graphify, atl_skill_registry_judgment_day, atl_skill_registry_orca_cli, atl_skill_registry_orchestration, atl_skill_registry_pair, atl_skill_registry_sanity_best_practices, atl_skill_registry_sanity_migration, atl_skill_registry_skill_creator, atl_skill_registry_skill_improver, atl_skill_registry_story, atl_skill_registry_work_unit_commits [EXTRACTED 1.00]
- **Supabase Schema Tables** — docs_architecture_schools_table, docs_architecture_profiles_table, docs_architecture_school_access_table, docs_architecture_student_tutors_table, docs_architecture_students_table, docs_architecture_bracelets_table, docs_architecture_devices_table, docs_architecture_attendance_table [EXTRACTED 1.00]
- **NFC Scan Screen Flow** — design_stitch_control_escolar_nfc_nfc_scan_mode_selector, design_stitch_control_escolar_nfc_nfc_scan_nfc_zone, design_stitch_control_escolar_nfc_nfc_scan_hero_card, design_stitch_control_escolar_nfc_nfc_scan_realtime_feed [INFERRED 0.85]
- **Register Student Flow** — design_stitch_control_escolar_nfc_register_student_nfc_pairing, design_stitch_control_escolar_nfc_register_student_form, design_stitch_control_escolar_nfc_register_student_guardians, design_stitch_control_escolar_nfc_register_student_actions [INFERRED 0.85]
- **Attendance Recording Decisions** — docs_decisions_002_regla_asistencia_diaria, docs_decisions_003_registro_manual, docs_decisions_002_rpc_record_attendance, docs_decisions_003_rpc_contract [INFERRED 0.85]
- **MVP School App Stages** — docs_roadmap_01_lectura_nfc, docs_roadmap_02_datos_alumnos, docs_roadmap_03_identificacion, docs_roadmap_04_acceso_personal, docs_roadmap_05_entrada_salida, docs_roadmap_06_offline, docs_roadmap_07_sincronizacion, docs_roadmap_08_preparacion [EXTRACTED 1.00]
- **Complete Student Placeholder Avatar Asset** — assets_images_student-placeholder_student_placeholder_avatar, assets_images_student-placeholder_avatar_design, assets_images_student-placeholder_color_scheme [EXTRACTED 1.00]
- **Complete Student Registration Flow** — design_stitch_control_escolar_nfc_register_student_nfc_wristband_pairing, design_stitch_control_escolar_nfc_register_student_student_form, design_stitch_control_escolar_nfc_register_student_guardian_information, design_stitch_control_escolar_nfc_register_student_security_features, design_stitch_control_escolar_nfc_register_student_link_save_button [INFERRED 0.90]
- **Bottom Navigation Tabs** — design_stitch_control_escolar_nfc_register_student_nfc_scan_tab, design_stitch_control_escolar_nfc_register_student_new_student_tab, design_stitch_control_escolar_nfc_register_student_history_reports_tab [EXTRACTED 1.00]

## Communities (44 total, 15 thin omitted)

### Community 0 - "Database Query Helpers"
Cohesion: 0.08
Nodes (30): bracelets_one_active_per_student, public.development_student_by_bracelet(), private.can_view_profile(), private.has_school_access(), private.is_student_tutor(), public.school_access, public.student_tutors, school_access_school_id_idx (+22 more)

### Community 1 - "Expo Core Modules"
Cohesion: 0.08
Nodes (38): expo-secure-store@~58.0.2, expo-constants, expo-crypto, expo-secure-store, react, emptyForm, FormField(), RegisterStudentScreen() (+30 more)

### Community 2 - "Node.js Built-ins & Config"
Cohesion: 0.05
Nodes (24): { Buffer }, createDevelopmentAuth(), authenticate(), requestJson(), signIn(), DevelopmentLoginConfiguration, isRecord(), SchoolSession (+16 more)

### Community 3 - "Expo Router & React Native App Layout"
Cohesion: 0.10
Nodes (30): expo-router, react-native, RootLayout(), styles, AppTabs(), CustomTabList(), styles, TabButton() (+22 more)

### Community 4 - "Project Constitution & Engineering Principles"
Cohesion: 0.06
Nodes (41): Aplicación de Asistencia Escolar, Documentación Conventions, Flujo de Desarrollo Personal, Git Policy (No commits without request), Principios de Ingeniería (7), Supabase Cloud Configuration, Tecnologías: React Native, Expo, TypeScript, Validación Requirements (+33 more)

### Community 5 - "NFC Scan Screen UI Components"
Cohesion: 0.06
Nodes (34): Bottom Navigation (Escaneo NFC active, Historial & Reportes), Header with School & NFC Status Indicator, Hero Verified Card (Último registro confirmado), Manual Entry Modal (Ingreso por Matrícula), Mode Selector (Entrada/Salida Segmented Control), NFC Active Scan Zone (animated sensor indicator), Real-time Feed (Flujo en Vivo), Action Buttons (Vincular y Guardar, Limpiar) (+26 more)

### Community 6 - "Manual Search Modal Components"
Cohesion: 0.11
Nodes (23): Chips(), ManualSearchModal(), Props, SearchBody(), styles, useStudentSearch(), allowedErrors(), createStudentSearchApi() (+15 more)

### Community 7 - "Attendance History Screens"
Cohesion: 0.13
Nodes (23): classroom(), formatTime(), HistoryScreen(), initials(), styles, TYPE_VIEW, api, HistoryStatus (+15 more)

### Community 8 - "Skill Registry Index"
Cohesion: 0.07
Nodes (29): Backlog Skill, Chained PR Skill, Cognitive Doc Design Skill, Delegator Contract, Go Testing Skill, Graphify Skill, Judgment Day Skill, Loading Protocol (+21 more)

### Community 9 - "Register Student Screen UI Components"
Cohesion: 0.08
Nodes (28): Action Buttons, Bottom Navigation Bar, Clear Form Button, Encrypted Registration, Gate Name: Puerta Principal, Guardian Information Section, Header with School Context, History & Reports Tab (+20 more)

### Community 10 - "Architecture Decisions & Attendance Rules"
Cohesion: 0.08
Nodes (27): attendance Table, Registro Manual de Asistencia, Regla de Asistencia Diaria Implementation, pg_advisory_xact_lock (concurrency), Alternativas Descartadas (3), Client Behavior: AT001 (duplicate), AT002 (confirm), Consecuencias (3), Día Escolar (timezone local) (+19 more)

### Community 11 - "App Configuration & Adaptive Icons"
Cohesion: 0.08
Nodes (25): backgroundColor, backgroundImage, foregroundImage, monochromeImage, adaptiveIcon, package, predictiveBackGestureEnabled, reactCompiler (+17 more)

### Community 12 - "Student Registration Service"
Cohesion: 0.13
Nodes (11): createStudentRegistrar(), createStudentRegistrationApi(), normalizeDraft(), RegistrationReceipt, RegistrationRejected, RegistrationState, restoreRegistration(), StudentDraft (+3 more)

### Community 13 - "Expo Package Dependencies"
Cohesion: 0.10
Nodes (20): dependencies, expo@~58.0.20, expo-constants@~58.0.13, expo-crypto@~58.0.7, expo-device@~58.0.5, expo-glass-effect@~58.0.5, expo-router@~58.0.27, expo-system-ui@~58.0.6 (+12 more)

### Community 14 - "React Native & Expo Extended Dependencies"
Cohesion: 0.12
Nodes (16): expo-font@~58.0.10, expo-linking@~58.0.14, expo-symbols@~58.0.4, react-native-gesture-handler@~3.3.0, react-native-screens@~4.30.0, react-native-web@~0.21.4, main, name (+8 more)

### Community 15 - "Attendance Service Core & Tests"
Cohesion: 0.16
Nodes (10): AttendanceRejection, createAttendanceApi(), json(), event, manualStudent, receipt(), send(), setup() (+2 more)

### Community 16 - "ESLint Configuration & Dev Dependencies"
Cohesion: 0.15
Nodes (13): { defineConfig }, expoConfig, devDependencies, eslint@9.39.5, eslint-config-expo@58.0.4, supabase@^2.122.0, @types/react@~19.3.0, typescript@~6.0.3 (+5 more)

### Community 17 - "Attendance Domain Models"
Cohesion: 0.19
Nodes (10): AttendanceEvent, AttendanceReceipt, AttendanceRejectionKind, AttendanceSource, PendingAttendance, RecordableStudent, RecorderState, REJECTION_CODES (+2 more)

### Community 18 - "Attendance Recorder & Scanner Services"
Cohesion: 0.23
Nodes (12): createAttendanceRecorder(), commit(), rejectionKind(), createAttendanceScanner(), process(), register(), remember(), resolve() (+4 more)

### Community 19 - "Reset Project Scripts"
Cohesion: 0.15
Nodes (8): exampleAssets, exampleDirPath, fs, oldDirs, path, readline, rl, root

### Community 20 - "Attendance Scanner Hook & Types"
Cohesion: 0.18
Nodes (9): scanner, AttendanceType, RecentMovement, ScanState, ScanStudent, ADR-0002, ADR-0003, lookupStudent() (+1 more)

### Community 21 - "Animation & Reanimated Dependencies"
Cohesion: 0.17
Nodes (8): expo-image@~58.0.17, react-native-reanimated@4.7.1, expo-image, react-native-reanimated, glowKeyframe, keyframe, logoKeyframe, styles

### Community 22 - "Splash Screen & Worklets Dependencies"
Cohesion: 0.18
Nodes (8): expo-splash-screen@~58.0.11, react-native-worklets@0.13.0, expo-splash-screen, react-native-worklets, glowKeyframe, keyframe, logoKeyframe, styles

### Community 23 - "TypeScript Configuration"
Cohesion: 0.25
Nodes (7): expo/tsconfig.base, compilerOptions, paths, strict, extends, include, @/assets/*

### Community 24 - "Supabase School Access Migration Tests"
Cohesion: 0.25
Nodes (7): migrated_nfc_results, migrated_rows, original_access, original_links, original_nfc_results, original_rows, original_rpc

### Community 25 - "Package Scripts"
Cohesion: 0.29
Nodes (7): scripts, android, ios, lint, reset-project, start, web

### Community 27 - "Student Placeholder Avatar Asset"
Cohesion: 0.67
Nodes (3): Avatar Design (Head and Shoulders Silhouette), Color Scheme (Light Blue Background, Purple Figure), Student Placeholder Avatar

### Community 28 - "Android Icon Foreground Asset"
Cohesion: 0.67
Nodes (3): Android Adaptive Icon, App Icon Foreground, NFC School Attendance Branding

### Community 29 - "React Logo Asset (2x)"
Cohesion: 0.67
Nodes (3): React Framework, React Logo Asset, UI Asset

## Knowledge Gaps
- **108 isolated node(s):** `ADR-0002`, `ADR-0002`, `ADR-0003`, `ADR-0003`, `ADR-0002` (+103 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 310 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Expo Core Modules` to `Expo Router & React Native App Layout`, `Manual Search Modal Components`, `Attendance History Screens`, `Expo Package Dependencies`, `React Native & Expo Extended Dependencies`, `Splash Screen & Worklets Dependencies`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **What connects `ADR-0002`, `ADR-0002`, `ADR-0003` to the rest of the system?**
  _108 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Database Query Helpers` be split into smaller, more focused modules?**
  _Cohesion score 0.08361581920903954 - nodes in this community are weakly interconnected._
- **Why does `react-native` connect `Expo Router & React Native App Layout` to `Expo Core Modules`, `Manual Search Modal Components`, `Attendance History Screens`, `Expo Package Dependencies`, `React Native & Expo Extended Dependencies`, `Animation & Reanimated Dependencies`, `Splash Screen & Worklets Dependencies`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Should `Expo Core Modules` be split into smaller, more focused modules?**
  _Cohesion score 0.07686932215234102 - nodes in this community are weakly interconnected._
- **Why does `dependencies` connect `Expo Package Dependencies` to `Expo Status Bar Dependency`, `Expo Core Modules`, `React Native NFC Manager Dependency`, `React Native Safe Area Context Dependency`, `React Native & Expo Extended Dependencies`, `Animation & Reanimated Dependencies`, `Splash Screen & Worklets Dependencies`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Should `Node.js Built-ins & Config` be split into smaller, more focused modules?**
  _Cohesion score 0.05365402405180388 - nodes in this community are weakly interconnected._