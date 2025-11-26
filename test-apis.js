const http = require('http');

const BASE_URL = 'http://localhost:3000/api';

function makeRequest(method, path, body = null, token = null) {
    return new Promise((resolve, reject) => {
        const url = new URL(path, BASE_URL);
        const options = {
            hostname: url.hostname,
            port: url.port,
            path: url.pathname,
            method: method,
            headers: {
                'Content-Type': 'application/json',
            },
        };

        if (token) {
            options.headers['Authorization'] = `Bearer ${token}`;
        }

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => {
                data += chunk;
            });
            res.on('end', () => {
                try {
                    const json = JSON.parse(data);
                    resolve({ status: res.statusCode, data: json });
                } catch {
                    resolve({ status: res.statusCode, data: data });
                }
            });
        });

        req.on('error', (error) => {
            reject(error);
        });

        if (body) {
            req.write(JSON.stringify(body));
        }
        req.end();
    });
}

async function testAPIs() {
    console.log('🧪 Testing NestJS Task Tracker APIs...\n');

    try {
        // 1. Login
        console.log('1️⃣ Testing Login...');
        const loginRes = await makeRequest('POST', '/auth/login', {
            username: 'admin@example.com',
            password: 'secret',
        });
        console.log('   Status:', loginRes.status);
        if (loginRes.status === 201 && loginRes.data.access_token) {
            console.log('   ✅ Login successful!');
            const token = loginRes.data.access_token;
            console.log('   Token:', token.substring(0, 20) + '...\n');

            // 2. Create Team with Members
            console.log('2️⃣ Creating Team with Members...');
            const teamRes = await makeRequest(
                'POST',
                '/teams',
                {
                    name: 'Development Team',
                    members: [
                        {
                            name: 'Riya Patel',
                            email: 'riya@example.com',
                            role: 'Manager',
                        },
                        {
                            name: 'Arjun Shah',
                            email: 'arjun@example.com',
                            role: 'Engineer',
                        },
                    ],
                },
                token,
            );
            console.log('   Status:', teamRes.status);
            if (teamRes.status === 201) {
                console.log('   ✅ Team created!');
                console.log('   Team ID:', teamRes.data._id);
                console.log('   Members:', teamRes.data.members?.length || 0);
                const teamId = teamRes.data._id;
                const memberId = teamRes.data.members?.[0]?._id;
                console.log('   Member ID:', memberId, '\n');

                // 3. Create Task
                console.log('3️⃣ Creating Task...');
                const taskRes = await makeRequest(
                    'POST',
                    '/tasks',
                    {
                        title: 'Design System Implementation',
                        description: 'Create reusable component library',
                        dueDate: '2025-12-15T10:00:00.000Z',
                        priority: 'high',
                        status: 'pending',
                        assigneeId: memberId,
                    },
                    token,
                );
                console.log('   Status:', taskRes.status);
                if (taskRes.status === 201) {
                    console.log('   ✅ Task created!');
                    console.log('   Task ID:', taskRes.data._id);
                    console.log('   Assignee:', taskRes.data.assignee?.name || 'None');
                    const taskId = taskRes.data._id;
                    console.log('');

                    // 4. Get All Tasks
                    console.log('4️⃣ Getting All Tasks...');
                    const tasksRes = await makeRequest('GET', '/tasks', null, token);
                    console.log('   Status:', tasksRes.status);
                    if (tasksRes.status === 200) {
                        console.log('   ✅ Tasks retrieved!');
                        console.log('   Total tasks:', tasksRes.data?.length || 0);
                        if (tasksRes.data?.length > 0) {
                            const task = tasksRes.data[0];
                            console.log('   First task:', task.title);
                            console.log('   Assignee:', task.assignee?.name || 'None');
                            console.log('   Team:', task.assignee?.team?.name || 'None');
                        }
                        console.log('');

                        // 5. Update Task
                        console.log('5️⃣ Updating Task Status...');
                        const updateRes = await makeRequest(
                            'PATCH',
                            `/tasks/${taskId}`,
                            {
                                status: 'in_progress',
                                priority: 'medium',
                            },
                            token,
                        );
                        console.log('   Status:', updateRes.status);
                        if (updateRes.status === 200) {
                            console.log('   ✅ Task updated!');
                            console.log('   New status:', updateRes.data.status);
                            console.log('   New priority:', updateRes.data.priority);
                        }
                        console.log('');

                        // 6. Get All Teams
                        console.log('6️⃣ Getting All Teams...');
                        const teamsRes = await makeRequest('GET', '/teams', null, token);
                        console.log('   Status:', teamsRes.status);
                        if (teamsRes.status === 200) {
                            console.log('   ✅ Teams retrieved!');
                            console.log('   Total teams:', teamsRes.data?.length || 0);
                        }
                        console.log('');

                        console.log('✅ All API tests completed successfully!');
                    } else {
                        console.log('   ❌ Failed to get tasks');
                        console.log('   Response:', tasksRes.data);
                    }
                } else {
                    console.log('   ❌ Failed to create task');
                    console.log('   Response:', taskRes.data);
                }
            } else {
                console.log('   ❌ Failed to create team');
                console.log('   Response:', teamRes.data);
            }
        } else {
            console.log('   ❌ Login failed');
            console.log('   Response:', loginRes.data);
        }
    } catch (error) {
        console.error('❌ Error:', error.message);
        console.log('\n⚠️  Make sure:');
        console.log('   1. MongoDB is running on localhost:27017');
        console.log('   2. Server is running on port 3000');
        console.log('   3. .env file is configured correctly');
    }
}

// Wait a bit for server to start, then test
setTimeout(() => {
    testAPIs();
}, 3000);


