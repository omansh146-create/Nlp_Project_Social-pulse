"""
Creates a Desktop shortcut for Social Pulse START_SOCIAL_PULSE.bat
Run this once: python scripts/create_shortcut.py
"""
import os
import sys

def create_shortcut():
    try:
        import winshell
        from win32com.client import Dispatch
    except ImportError:
        # Install required packages
        os.system(f'"{sys.executable}" -m pip install winshell pywin32 --quiet')
        import winshell
        from win32com.client import Dispatch

    project_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    bat_path = os.path.join(project_dir, "START_SOCIAL_PULSE.bat")
    desktop = winshell.desktop()
    shortcut_path = os.path.join(desktop, "Social Pulse.lnk")

    shell = Dispatch("WScript.Shell")
    shortcut = shell.CreateShortCut(shortcut_path)
    shortcut.Targetpath = bat_path
    shortcut.WorkingDirectory = project_dir
    shortcut.IconLocation = bat_path
    shortcut.Description = "Start Social Pulse NLP Analytics Platform"
    shortcut.save()

    print(f"Shortcut created at: {shortcut_path}")

if __name__ == "__main__":
    create_shortcut()
