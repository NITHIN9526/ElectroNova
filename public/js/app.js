// js/app.js

document.addEventListener('DOMContentLoaded', async () => {
    const gallery = document.querySelector('.gallery');
    const loaderContainer = document.getElementById('loader-container');
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');

    let allProjects = [];

    // Show loader
    loaderContainer.style.display = 'flex';

    try {
        // Fetch projects from the API (Neon Postgres)
        const res = await fetch('/api/projects');
        const projects = res.ok ? await res.json() : null;

        if (!projects) {
            console.error('Error fetching projects:', res.status);
            gallery.innerHTML = '<p class="empty-state">Failed to load projects. Please try again later.</p>';
            return;
        }

        allProjects = projects;

        if (projects.length === 0) {
            gallery.innerHTML = '<p class="empty-state">No projects found. Add some from the admin panel!</p>';
        } else {
            renderProjects(allProjects, gallery);
            setupSearch();
        }
    } catch (err) {
        console.error('Unexpected error:', err);
    } finally {
        loaderContainer.style.display = 'none';
    }

    function setupSearch() {
        if (!searchInput) return;

        const performSearch = () => {
            const query = searchInput.value.toLowerCase().trim();
            const filtered = allProjects.filter(p => {
                const titleMatch = p.title?.toLowerCase().includes(query);
                const descMatch = p.description?.toLowerCase().includes(query);
                const compMatch = p.components?.toLowerCase().includes(query);
                return titleMatch || descMatch || compMatch;
            });

            if (filtered.length === 0) {
                gallery.innerHTML = '<p class="empty-state">No matching projects found.</p>';
            } else {
                renderProjects(filtered, gallery);
            }
        };

        searchInput.addEventListener('input', performSearch);
        if (searchBtn) {
            searchBtn.addEventListener('click', performSearch);
        }
    }
});

function renderProjects(projects, container) {
    container.innerHTML = ''; // Clear container

    projects.forEach(project => {
        const card = document.createElement('article');
        card.className = 'project-card';

        // Extract media array or fallback to old schema
        let mediaArray = [];
        if (project.media && Array.isArray(project.media) && project.media.length > 0) {
            mediaArray = project.media;
        } else if (project.media_url) {
            mediaArray = [{ url: project.media_url, type: project.media_type }];
        } else {
            mediaArray = [{ url: 'https://via.placeholder.com/400x300?text=No+Media', type: 'image/jpeg' }];
        }

        // Build HTML for the scrolling gallery
        let mediaGalleryHTML = '<div class="media-gallery">';
        mediaArray.forEach(m => {
            if (m.type && m.type.startsWith('video')) {
                mediaGalleryHTML += `<video class="project-media" src="${m.url}" controls muted></video>`;
            } else {
                mediaGalleryHTML += `<img class="project-media" src="${m.url}" alt="${escapeHTML(project.title)}" loading="lazy">`;
            }
        });
        mediaGalleryHTML += '</div>';

        // Format Date
        const dateObj = new Date(project.created_at || Date.now());
        const formattedDate = dateObj.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

        const desc = project.description || '';
        const shortDesc = desc.length > 110 ? desc.substring(0, 110).trimEnd() + '…' : desc;

        card.innerHTML = `
            ${mediaGalleryHTML}
            <div class="project-info">
                <a class="project-title-link" href="project.html?id=${project.id}">
                    <h3 class="project-title">${escapeHTML(project.title)}</h3>
                </a>
                <p class="project-desc">${escapeHTML(shortDesc)}</p>
                <div class="project-meta">
                    <span class="project-date">${formattedDate}</span>
                    <a class="project-link" href="project.html?id=${project.id}">View details <span aria-hidden="true">&rarr;</span></a>
                </div>
            </div>
        `;

        // Whole card opens the project page (links, buttons and video controls keep their own behaviour)
        card.classList.add('is-link');
        card.addEventListener('click', (e) => {
            if (e.target.closest('a, button, video')) return;
            window.location.href = `project.html?id=${project.id}`;
        });

        container.appendChild(card);
    });
}

// Utility to prevent XSS
function escapeHTML(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.innerText = str;
    return div.innerHTML;
}

// Get demo projects
function getDemoProjects() {
    return [
        {
            title: "IoT Smart Home Hub",
            description: "A custom ESP32-based smart home controller with a responsive web interface.",
            media: [
                { url: "https://images.unsplash.com/photo-1518770660439-4636190af475?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80", type: "image/jpeg" },
                { url: "https://images.unsplash.com/photo-1555664424-778a1e5e1b48?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80", type: "image/jpeg" }
            ],
            components: "ESP32, Relay Module, DHT11 Temp Sensor",
            created_at: new Date().toISOString()
        },
        {
            title: "Automated Drone",
            description: "Quadcopter flight controller programmed from scratch using STM32.",
            media: [
                { url: "https://images.unsplash.com/photo-1473968512647-3e447244af8f?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80", type: "image/jpeg" }
            ],
            components: "STM32, MPU6050 Gyro, Brushless Motors",
            created_at: new Date(Date.now() - 86400000).toISOString()
        },
        {
            title: "Arduino Robot Arm",
            description: "A 6-axis robotic arm controlled via a custom desktop application.",
            media: [
                { url: "https://images.unsplash.com/photo-1580584126903-c17d41830450?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80", type: "image/jpeg" }
            ],
            components: "Arduino Uno, MG996R Servos, Acrylic chassis",
            created_at: new Date(Date.now() - 172800000).toISOString()
        }
    ];
}

// Contact Form - Telegram Bot / Terminal Console Integration
document.addEventListener('DOMContentLoaded', () => {
    const contactForm = document.getElementById('contact-form');
    const consoleResponse = document.getElementById('console-response');
    const submitBtn = document.getElementById('comms-submit-btn');

    if (contactForm && consoleResponse) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const name = document.getElementById('contact-name').value.trim();
            const email = document.getElementById('contact-email').value.trim();
            const message = document.getElementById('contact-message').value.trim();

            // Prevent double submission
            submitBtn.disabled = true;
            
            // Set initial connection progress state
            consoleResponse.className = 'console-status progress';
            consoleResponse.innerHTML = `
                <span class="status-marker purple">●</span>
                <span class="status-text">Sending your message...</span>
            `;

            // Secure proxy endpoint (server keeps the bot token in env vars)
            const proxyUrl = '/api/sendMessage';

            try {
                // Update console status to sending packet
                setTimeout(() => {
                    consoleResponse.innerHTML = `
                        <span class="status-marker purple">●</span>
                        <span class="status-text">Almost there...</span>
                    `;
                }, 800);

                // Format Markdown message text for Telegram bot
                const timestamp = new Date().toISOString();
                const textMessage = `🔌 *New Comms Telemetry Received!*\n\n` +
                                    `⏱️ *Timestamp:* \`${timestamp}\`\n\n` +
                                    `👤 *Sender Name:* \`${name}\`\n` +
                                    `✉️ *Routing Addr:* \`${email}\`\n\n` +
                                    `📝 *Payload Message:*\n"${message}"`;

                // Send to server-side proxy which holds the token
                const response = await fetch(proxyUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, message, timestamp })
                });

                const result = await response.json();

                if (response.ok && result.ok) {
                    setTimeout(() => {
                        consoleResponse.className = 'console-status success';
                        consoleResponse.innerHTML = `
                            <span class="status-marker green">●</span>
                            <span class="status-text">Message sent. Thank you, ${escapeHTML(name)}! I'll get back to you soon.</span>
                        `;
                        contactForm.reset();
                        submitBtn.disabled = false;
                    }, 1800);
                } else {
                    // If server returned an error, throw to trigger fallback
                    throw new Error(result.error || result.description || 'API Error');
                }
            } catch (err) {
                console.error('Contact form failed:', err);
                setTimeout(() => {
                    consoleResponse.className = 'console-status error';
                    consoleResponse.innerHTML = `
                        <span class="status-marker">●</span>
                        <span class="status-text">Couldn't send your message. Please try again, or email me directly.</span>
                    `;
                    // Keep what the visitor typed so nothing is lost
                    submitBtn.disabled = false;
                }, 800);
            }
        });
    }
});


