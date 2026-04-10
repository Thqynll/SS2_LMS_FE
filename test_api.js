import { viewDocument, getDocumentSummary } from './src/api/axiosClient.js';
import axios from 'axios';

// To bypass auth in script just for a quick test, we can fetch token or manually set it.
// Wait, localstorage is not available in node. I will just curl directly using powershell instead of a node script, or read from localStorage in a browser... wait, let me just curl the backend locally using a known token? Or better, just implement the component to fetch it and console.log it!
