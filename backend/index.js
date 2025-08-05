import { GoogleGenerativeAI } from '@google/generative-ai';
import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { getJson } from 'serpapi';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const SERPAPI_API_KEY = process.env.SERPAPI_API_KEY;

if (!GEMINI_API_KEY || !SERPAPI_API_KEY) {
  console.error("Error: GEMINI_API_KEY or SERPAPI_API_KEY is not set in the environment variables.");
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

const webSearch = async (query) => {
  console.log(`Performing web search for: "${query}"`);
  try {
    const searchResults = await getJson({
      engine: 'google',
      q: query,
      api_key: SERPAPI_API_KEY,
    });
    return {
      results: searchResults.organic_results.map(r => ({ title: r.title, snippet: r.snippet })),
    };
  } catch (error) {
    console.error('Error during web search:', error);
    return { error: 'Failed to perform web search.' };
  }
};

const availableFunctions = {
  web_search: webSearch,
};

const tools = [
  {
    functionDeclarations: [
      {
        name: 'web_search',
        description: 'Performs a web search for a given topic to find relevant information.',
        parameters: {
          type: 'object',
          properties: {
            query: {
              type: 'string',
              description: 'The search query.',
            },
          },
          required: ['query'],
        },
      },
    ],
  },
];

app.get('/test', async (req, res) => {
  res.json({ message: 'Test endpoint is working!' });
});


// app.post('/research', async (req, res) => {
//   const { query } = req.body;
//   if (!query) {
//     return res.status(400).json({ error: 'Query is required.' });
//   }
//   console.log(`Received research query: "${query}"`);

//   try {
//     const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

//     const chat = model.startChat({
//       tools: tools,
//       toolConfig: {
//         functionCallingConfig: {
//           mode: 'AUTO', // Allow model to decide between function call and text response
//         },
//       },
//     });

//     // Explicitly instruct the model to search once and summarize
//     const modifiedQuery = `Perform a web search for "${query}" and provide a concise summary of the results in 3-5 sentences. Do not request additional searches after receiving the results.`;
//     const result = await chat.sendMessage(modifiedQuery);
//     const response = result.response;
//     console.log('Model response:', JSON.stringify(response, null, 2));

//     const functionCalls = response.functionCalls();
//     console.log('Function calls:', JSON.stringify(functionCalls, null, 2));

//     if (functionCalls && functionCalls.length > 0) {
//       console.log('Model wants to call a function:', functionCalls.map(fc => fc.name).join(', '));

//       const functionResponses = await Promise.all(
//         functionCalls.map(async (call) => {
//           const apiToCall = availableFunctions[call.name];
//           if (apiToCall) {
//             try {
//               const functionResult = await apiToCall(call.args.query);
//               console.log('Search function result:', JSON.stringify(functionResult, null, 2));
//               return {
//                 functionResponse: {
//                   name: call.name,
//                   response: functionResult,
//                 },
//               };
//             } catch (error) {
//               console.error(`Error in ${call.name} function:`, error);
//               return {
//                 functionResponse: {
//                   name: call.name,
//                   response: { error: `Failed to execute ${call.name}: ${error.message}` },
//                 },
//               };
//             }
//           } else {
//             console.error(`Unknown function call requested: ${call.name}`);
//             return {
//               functionResponse: {
//                 name: call.name,
//                 response: { error: `Unknown function ${call.name}.` },
//               },
//             };
//           }
//         })
//       );

//       console.log('Function responses:', JSON.stringify(functionResponses, null, 2));

//       // Send function responses
//       const functionResult = await chat.sendMessage(functionResponses);
//       console.log('Function result:', JSON.stringify(functionResult, null, 2));

//       const secondFunctionCalls = functionResult.response.functionCalls();
//       if (secondFunctionCalls && secondFunctionCalls.length > 0) {
//         console.error('Unexpected function call in function result:', JSON.stringify(secondFunctionCalls, null, 2));
//         // Try one more time with an explicit summary instruction
//         const summaryInstruction = `Using the previously provided search results, generate a concise summary of the information about "${query}" in 3-5 sentences. Do not request additional function calls; provide the final text answer immediately.`;
//         const summaryResult = await chat.sendMessage(summaryInstruction);
//         console.log('Summary result:', JSON.stringify(summaryResult, null, 2));

//         const summaryFunctionCalls = summaryResult.response.functionCalls();
//         if (summaryFunctionCalls && summaryFunctionCalls.length > 0) {
//           console.error('Unexpected function call in summary result:', JSON.stringify(summaryFunctionCalls, null, 2));
//           res.status(500).json({ error: 'Model repeatedly requested function calls instead of generating a text response.' });
//           return;
//         }

//         const finalAnswer = summaryResult.response.text() || 'No text response generated by the model.';
//         console.log('Sending final answer (from tool) to frontend:', finalAnswer);
//         res.json({ answer: finalAnswer });
//       } else {
//         const finalAnswer = functionResult.response.text() || 'No text response generated by the model.';
//         console.log('Sending final answer (from tool) to frontend:', finalAnswer);
//         res.json({ answer: finalAnswer });
//       }
//     } else {
//       const answer = response.text();
//       console.log('Sending direct answer to frontend:', answer);
//       res.json({ answer });
//     }
//   } catch (error) {
//     console.error('Error in research process:', error);
//     res.status(500).json({ error: 'Something went wrong on the server.' });
//   }
// });

app.post('/research', async (req, res) => {
  const { query } = req.body;
  if (!query) {
    return res.status(400).json({ error: 'Query is required.' });
  }
  console.log(`Received research query: "${query}"`);

  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      systemInstruction: 'You are a ReAct agent. For any task, follow these steps: 1) Reason about the task and describe your thought process. 2) Act by calling the appropriate function (e.g., web_search) if needed. 3) Observe the results and summarize them. Do not request additional function calls after receiving results. Provide a concise summary in 3-5 sentences as the final answer.'
    });

    const chat = model.startChat({
      tools: tools,
      toolConfig: {
        functionCallingConfig: {
          mode: 'AUTO', // Allow model to decide between function call and text response
        },
      },
    });

    // Collect thinking process steps
    const thinkingProcess = [];

    // Step 1: Initial reasoning
    const initialThought = `Reasoning: To answer the query "${query}", I need to gather relevant information. I will use the web_search function to find up-to-date information about "${query}".`;
    thinkingProcess.push({ step: 'Thought', content: initialThought });
    console.log('Initial thought:', initialThought);

    // Step 2: Send query to trigger function call
    const modifiedQuery = `Perform a web search for "${query}" and provide a concise summary of the results in 3-5 sentences. Do not request additional searches after receiving the results.`;
    const result = await chat.sendMessage(modifiedQuery);
    const response = result.response;
    console.log('Model response:', JSON.stringify(response, null, 2));

    const functionCalls = response.functionCalls();
    console.log('Function calls:', JSON.stringify(functionCalls, null, 2));

    if (functionCalls && functionCalls.length > 0) {
      console.log('Model wants to call a function:', functionCalls.map(fc => fc.name).join(', '));
      thinkingProcess.push({ step: 'Action', content: `Calling function: web_search with query "${query}"` });

      const functionResponses = await Promise.all(
        functionCalls.map(async (call) => {
          const apiToCall = availableFunctions[call.name];
          if (apiToCall) {
            try {
              const functionResult = await apiToCall(call.args.query);
              console.log('Search function result:', JSON.stringify(functionResult, null, 2));
              thinkingProcess.push({ step: 'Observation', content: JSON.stringify(functionResult, null, 2) });
              return {
                functionResponse: {
                  name: call.name,
                  response: functionResult,
                },
              };
            } catch (error) {
              console.error(`Error in ${call.name} function:`, error);
              thinkingProcess.push({ step: 'Observation', content: `Error in ${call.name}: ${error.message}` });
              return {
                functionResponse: {
                  name: call.name,
                  response: { error: `Failed to execute ${call.name}: ${error.message}` },
                },
              };
            }
          } else {
            console.error(`Unknown function call requested: ${call.name}`);
            thinkingProcess.push({ step: 'Observation', content: `Unknown function ${call.name}.` });
            return {
              functionResponse: {
                name: call.name,
                response: { error: `Unknown function ${call.name}.` },
              },
            };
          }
        })
      );

      console.log('Function responses:', JSON.stringify(functionResponses, null, 2));

      // Step 3: Send function responses
      const functionResult = await chat.sendMessage(functionResponses);
      console.log('Function result:', JSON.stringify(functionResult, null, 2));
      thinkingProcess.push({ step: 'Thought', content: `Received search results. Now summarizing the information for "${query}".` });

      const secondFunctionCalls = functionResult.response.functionCalls();
      if (secondFunctionCalls && secondFunctionCalls.length > 0) {
        console.error('Unexpected function call in function result:', JSON.stringify(secondFunctionCalls, null, 2));
        thinkingProcess.push({ step: 'Error', content: 'Model requested another function call instead of generating a text response.' });
        res.status(500).json({ error: 'Model requested another function call instead of generating a text response.', thinkingProcess });
        return;
      }

      const functionText = functionResult.response.text();
      if (functionText) {
        console.log('Function text response:', functionText);
        thinkingProcess.push({ step: 'Final Answer', content: functionText });
        res.json({ answer: functionText, thinkingProcess });
        return;
      }

      // Step 4: Fallback summary instruction
      const summaryInstruction = `Using the previously provided search results, generate a concise summary of the information about "${query}" in 3-5 sentences. Do not request additional function calls; provide the final text answer immediately.`;
      thinkingProcess.push({ step: 'Thought', content: `No text response received. Sending explicit summary instruction for "${query}".` });
      const summaryResult = await chat.sendMessage(summaryInstruction);
      console.log('Summary result:', JSON.stringify(summaryResult, null, 2));

      const summaryFunctionCalls = summaryResult.response.functionCalls();
      if (summaryFunctionCalls && summaryFunctionCalls.length > 0) {
        console.error('Unexpected function call in summary result:', JSON.stringify(summaryFunctionCalls, null, 2));
        thinkingProcess.push({ step: 'Error', content: 'Model requested another function call in summary step.' });
        res.status(500).json({ error: 'Model requested another function call in summary step.', thinkingProcess });
        return;
      }

      const finalAnswer = summaryResult.response.text() || 'No text response generated by the model.';
      console.log('Sending final answer (from tool) to frontend:', finalAnswer);
      thinkingProcess.push({ step: 'Final Answer', content: finalAnswer });
      res.json({ answer: finalAnswer, thinkingProcess });
    } else {
      const answer = response.text();
      console.log('Sending direct answer to frontend:', answer);
      thinkingProcess.push({ step: 'Final Answer', content: answer });
      res.json({ answer, thinkingProcess });
    }
  } catch (error) {
    console.error('Error in research process:', error);
    thinkingProcess.push({ step: 'Error', content: `Error in research process: ${error.message}` });
    res.status(500).json({ error: 'Something went wrong on the server.', thinkingProcess });
  }
});
const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});