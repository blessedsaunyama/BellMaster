# **App Name**: BellWise

## Core Features:

- Period Management: Add, edit, and remove bell schedule periods with auto-generated IDs.
- Master Switch Control: Toggle the /control/enabled to suspend/resume all bells.
- Manual/Emergency Bell: Button to set /control/manualOverride/trigger = true for emergency bell.
- Heartbeat Monitoring: Display 'System Online' or 'System Offline' based on /control/heartbeat/lastSeen timestamp.
- Duration Settings: Allow users to set global durations for lesson, recess, and home in /settings/durations.
- Period Auto-Sort: Automatically adjust the order of bell schedule by time.
- Firebase Integration: Integrate with Firebase Realtime Database using provided API key: 'AIzaSyDBOkaJF3YIuqgMRS124a8czWfzn01b6xk'.

## Style Guidelines:

- Primary color: Forest green (#388E3C) to convey a sense of calm and reliability associated with scheduled events.  Use the --primary variable.
- Background color: Light green (#E8F5E9) providing a soft and unobtrusive backdrop for the interface. Use the --background variable.
- Accent color: Teal (#008080), used to highlight interactive elements, ensuring clear affordance and usability. Use the --accent variable.
- Body and headline font: 'PT Sans', a humanist sans-serif which provides a modern yet warm feel for readability.
- Code font: 'Source Code Pro' for displaying Firebase paths.
- Use clear, minimalistic icons to represent actions and states, such as bell types and system status.
- Design a clear and logically structured layout, emphasizing essential information, and using a card-based approach for managing period schedules and durations.