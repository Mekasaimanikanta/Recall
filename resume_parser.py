"""
resume_parser.py - Resume File Parser
Reads uploaded resume files (PDF or TXT) and extracts the text content.
"""

import io


class ResumeParser:
    """
    Parses resume files uploaded by the user.
    Supports: PDF files and plain text (.txt) files.
    """

    def parse(self, file):
        """
        Main function: accepts a file object and returns extracted text.
        
        Args:
            file: The uploaded file object from Flask (request.files)
        
        Returns:
            str: The extracted text from the resume
        """
        filename = file.filename.lower()

        if filename.endswith('.pdf'):
            return self._parse_pdf(file)
        elif filename.endswith('.txt'):
            return self._parse_txt(file)
        else:
            # Try to read as text anyway
            try:
                return self._parse_txt(file)
            except:
                return None

    def _parse_pdf(self, file):
        """
        Extracts text from a PDF file using PyPDF2.
        """
        try:
            import PyPDF2

            # Read the file into memory
            file_bytes = io.BytesIO(file.read())
            reader = PyPDF2.PdfReader(file_bytes)

            # Extract text from all pages
            text = ""
            for page_num in range(len(reader.pages)):
                page = reader.pages[page_num]
                text += page.extract_text() + "\n"

            # Clean up extra whitespace
            text = " ".join(text.split())
            return text if text.strip() else None

        except ImportError:
            # If PyPDF2 is not installed, return an error message
            return "ERROR: PyPDF2 not installed. Run: pip install PyPDF2"
        except Exception as e:
            return f"ERROR reading PDF: {str(e)}"

    def _parse_txt(self, file):
        """
        Reads a plain text file.
        """
        try:
            # Read and decode the text file
            content = file.read()
            if isinstance(content, bytes):
                text = content.decode('utf-8', errors='ignore')
            else:
                text = content
            return text.strip() if text.strip() else None
        except Exception as e:
            return f"ERROR reading text file: {str(e)}"
