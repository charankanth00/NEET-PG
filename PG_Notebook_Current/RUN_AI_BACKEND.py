"""Run the local API with a hidden, process-only Gemini key prompt."""
import getpass
import os
import runpy

if __name__ == '__main__':
    if not os.environ.get('GEMINI_API_KEY'):
        key = getpass.getpass('Gemini API key (hidden; Enter to run without AI): ').strip()
        if key:
            os.environ['GEMINI_API_KEY'] = key
    print('Key stays in this process; it is not saved to a file. Stop with Ctrl+C.')
    runpy.run_module('backend.api.server', run_name='__main__')
