@echo off
cd /d "%~dp0"
echo ======================================================================
echo Generating QueueFlex Academic Report (.docx)
echo Subject: Design Thinking (TYBSc Data Science)
echo Student: Arman S. Momin (Roll No. 52)
echo ======================================================================
python generate_report.py
echo.
echo If Python completed successfully, your report is saved at:
echo %~dp0QueueFlex_Design_Thinking_Report.docx
echo ======================================================================
pause
