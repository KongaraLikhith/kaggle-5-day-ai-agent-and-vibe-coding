document.addEventListener('DOMContentLoaded', () => {
    const refreshBtn = document.getElementById('refresh-btn');
    const notesContainer = document.getElementById('notes-container');

    // Function to fetch and render release notes
    const fetchNotes = async () => {
        // Set loading state
        refreshBtn.classList.add('loading');
        
        try {
            const response = await fetch('/api/notes');
            if (!response.ok) throw new Error('Network response was not ok');
            const data = await response.json();
            
            // Clear the container
            notesContainer.innerHTML = '';
            
            if (data.length === 0) {
                notesContainer.innerHTML = '<p style="text-align:center; color: var(--text-secondary); font-size: 1.1rem; padding: 2rem;">No release notes found at the moment.</p>';
                return;
            }

            data.forEach((note, index) => {
                // Parse and format the date
                const dateObj = new Date(note.published);
                const dateStr = dateObj.toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                });

                // Create text for the Tweet (Title + Link + hashtags)
                // We make sure it fits well within the standard character limits
                const tweetText = encodeURIComponent(`Check out this Google BigQuery Update: ${note.title}\n\n#BigQuery #GoogleCloud #DataEngineering`);
                const tweetUrl = `https://twitter.com/intent/tweet?text=${tweetText}&url=${encodeURIComponent(note.link)}`;

                // Staggered animation delay for cards to slide in beautifully
                const delay = index * 0.1;

                // Create card element
                const card = document.createElement('div');
                card.className = 'note-card';
                card.style.animationDelay = `${delay}s`;
                
                card.innerHTML = `
                    <div class="note-header">
                        <a href="${note.link}" target="_blank" rel="noopener noreferrer" class="note-title">${note.title}</a>
                        <span class="note-date"><i class="fa-regular fa-calendar"></i> ${dateStr}</span>
                    </div>
                    <div class="note-content">
                        ${note.summary}
                    </div>
                    <div class="note-actions">
                        <a href="${tweetUrl}" target="_blank" rel="noopener noreferrer" class="tweet-btn">
                            <i class="fa-brands fa-twitter"></i> Tweet this Update
                        </a>
                    </div>
                `;
                
                notesContainer.appendChild(card);
            });
        } catch (error) {
            console.error('Error fetching notes:', error);
            notesContainer.innerHTML = `
                <div style="text-align:center; color: #f87171; padding: 3rem; background: rgba(239, 68, 68, 0.1); border-radius: 12px; border: 1px solid rgba(239, 68, 68, 0.2);">
                    <i class="fa-solid fa-circle-exclamation" style="font-size: 2.5rem; margin-bottom: 1rem;"></i>
                    <p style="font-size: 1.1rem;">Failed to load release notes. Please check your connection and try refreshing.</p>
                </div>
            `;
        } finally {
            // Remove loading state with a slight delay so the UI doesn't feel jarring
            setTimeout(() => {
                refreshBtn.classList.remove('loading');
            }, 600);
        }
    };

    // Initial fetch on page load
    fetchNotes();

    // Attach event listener to the refresh button
    refreshBtn.addEventListener('click', () => {
        // Only fetch if not already loading
        if (!refreshBtn.classList.contains('loading')) {
            // Add a little container fade out/in effect for manual refreshes
            notesContainer.style.opacity = '0.5';
            notesContainer.innerHTML = '<div class="loader-container"><div class="spinner"></div></div>';
            notesContainer.style.opacity = '1';
            fetchNotes();
        }
    });
});
