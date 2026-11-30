/* Interactive Leaflet + OpenStreetMap Location Picker for Create Run */
(function () {
    let mapInstance = null;
    let tileLayer = null;
    let pinMarker = null;
    let mapInitialized = false;
    let leafletLoadingPromise = null;

    function getElements() {
        return {
            modal: document.getElementById('createRunModal'),
            mapEl: document.getElementById('runLocationMap'),
            searchInput: document.getElementById('runMapSearchInput'),
            searchBtn: document.getElementById('runMapSearchBtn'),
            resultsBox: document.getElementById('runMapSearchResults'),
            venueInput: document.getElementById('runVenueInput'),
            latInput: document.getElementById('runLatitudeInput'),
            lngInput: document.getElementById('runLongitudeInput'),
            pinStatus: document.getElementById('runPinStatus'),
            locateBtn: document.getElementById('runLocateMeBtn'),
        };
    }

    function ensureLeafletLoaded() {
        if (typeof window.L !== 'undefined') {
            return Promise.resolve(window.L);
        }
        if (leafletLoadingPromise) {
            return leafletLoadingPromise;
        }

        leafletLoadingPromise = new Promise(function (resolve, reject) {
            if (!document.querySelector('link[href*="leaflet"]')) {
                const css = document.createElement('link');
                css.rel = 'stylesheet';
                css.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';
                document.head.appendChild(css);
            }

            const existingScript = document.querySelector('script[src*="leaflet"]');
            if (existingScript) {
                existingScript.addEventListener('load', function () {
                    resolve(window.L);
                });
                existingScript.addEventListener('error', reject);
                return;
            }

            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
            script.onload = function () {
                resolve(window.L);
            };
            script.onerror = reject;
            document.head.appendChild(script);
        });

        return leafletLoadingPromise;
    }

    function updatePinStatus(lat, lng, label) {
        const { latInput, lngInput, pinStatus } = getElements();
        if (latInput) latInput.value = lat.toFixed(6);
        if (lngInput) lngInput.value = lng.toFixed(6);
        if (pinStatus) {
            pinStatus.textContent = label
                ? 'Pinned: ' + label + ' (' + lat.toFixed(4) + ', ' + lng.toFixed(4) + ')'
                : 'Pinned: ' + lat.toFixed(5) + ', ' + lng.toFixed(5);
        }
    }

    function placePin(lat, lng, zoomLevel) {
        if (!mapInstance || typeof window.L === 'undefined') return;
        const coords = [lat, lng];

        if (!pinMarker) {
            pinMarker = window.L.marker(coords, { draggable: true }).addTo(mapInstance);
            pinMarker.on('dragend', function () {
                const pos = pinMarker.getLatLng();
                void reverseGeocodeAndFill(pos.lat, pos.lng);
            });
        } else {
            pinMarker.setLatLng(coords);
        }

        if (typeof zoomLevel === 'number') {
            mapInstance.setView(coords, zoomLevel);
        } else {
            mapInstance.panTo(coords);
        }
    }

    async function reverseGeocodeAndFill(lat, lng) {
        const { venueInput } = getElements();
        updatePinStatus(lat, lng);

        try {
            let address = '';
            const resp = await fetch(
                '/home/api/reverse-geocode/?lat=' + encodeURIComponent(lat) + '&lng=' + encodeURIComponent(lng)
            );
            if (resp.ok) {
                const data = await resp.json();
                if (data && data.formatted_address) {
                    address = data.formatted_address;
                }
            }

            if (!address) {
                const directResp = await fetch(
                    'https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=' +
                        encodeURIComponent(lat) +
                        '&lon=' +
                        encodeURIComponent(lng)
                );
                if (directResp.ok) {
                    const directData = await directResp.json();
                    address = directData && directData.display_name ? directData.display_name : '';
                }
            }

            if (address && venueInput) {
                venueInput.value = address;
                updatePinStatus(lat, lng, address);
            }
        } catch {
            // Keep coordinates pinned even if reverse lookup fails
        }
    }

    async function searchPlaces() {
        const { searchInput, searchBtn, resultsBox, venueInput } = getElements();
        if (!searchInput || !resultsBox) return;

        const q = searchInput.value.trim();
        if (q.length < 2) {
            resultsBox.classList.add('hidden');
            resultsBox.innerHTML = '';
            return;
        }

        if (searchBtn) searchBtn.disabled = true;
        try {
            let results = [];
            const resp = await fetch('/home/api/place-search/?q=' + encodeURIComponent(q));
            if (resp.ok) {
                const data = await resp.json();
                if (Array.isArray(data.results)) {
                    results = data.results;
                }
            } else {
                const directResp = await fetch(
                    'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&q=' + encodeURIComponent(q)
                );
                if (directResp.ok) {
                    const raw = await directResp.json();
                    results = (Array.isArray(raw) ? raw : []).map(function (item) {
                        return {
                            label: item.display_name || item.name || '',
                            lat: Number(item.lat),
                            lng: Number(item.lon),
                        };
                    });
                }
            }

            resultsBox.innerHTML = '';
            if (results.length === 0) {
                const empty = document.createElement('div');
                empty.className = 'px-3 py-2 text-xs text-slate-400';
                empty.textContent = 'No places found. Try clicking directly on the map to drop a pin.';
                resultsBox.appendChild(empty);
                resultsBox.classList.remove('hidden');
                return;
            }

            results.forEach(function (item) {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'map-search-result-btn';
                btn.innerHTML = '<i class="fa-solid fa-location-dot text-[#FBBF24] mt-0.5 flex-shrink-0"></i><span></span>';
                btn.querySelector('span').textContent = item.label;

                btn.addEventListener('click', function () {
                    placePin(item.lat, item.lng, 16);
                    if (venueInput) venueInput.value = item.label;
                    updatePinStatus(item.lat, item.lng, item.label);
                    resultsBox.classList.add('hidden');
                    resultsBox.innerHTML = '';
                });

                resultsBox.appendChild(btn);
            });

            resultsBox.classList.remove('hidden');
        } catch {
            resultsBox.classList.add('hidden');
        } finally {
            if (searchBtn) searchBtn.disabled = false;
        }
    }

    function applyTileTheme() {
        if (!mapInstance || typeof window.L === 'undefined') return;
        if (tileLayer) {
            return;
        }
        tileLayer = window.L.tileLayer(
            'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
            {
                maxZoom: 19,
                attribution: 'Tiles &copy; Esri',
            }
        ).addTo(mapInstance);
    }

    function refreshMapSize() {
        if (!mapInstance) return;
        mapInstance.invalidateSize();
        setTimeout(function () {
            if (mapInstance) mapInstance.invalidateSize();
        }, 120);
        setTimeout(function () {
            if (mapInstance) mapInstance.invalidateSize();
        }, 320);
    }

    async function initRunMapPicker() {
        const { mapEl, searchInput, searchBtn, locateBtn, latInput, lngInput, pinStatus } = getElements();
        if (!mapEl) return;

        try {
            await ensureLeafletLoaded();
        } catch {
            if (pinStatus) {
                pinStatus.textContent = 'Could not load map tiles. You can still type your meeting address above.';
            }
            return;
        }

        if (typeof window.L === 'undefined') return;

        if (mapInitialized && mapInstance) {
            applyTileTheme();
            refreshMapSize();
            return;
        }

        const savedLat = parseFloat(latInput && latInput.value ? latInput.value : '');
        const savedLng = parseFloat(lngInput && lngInput.value ? lngInput.value : '');
        const hasSavedCoords = !Number.isNaN(savedLat) && !Number.isNaN(savedLng);

        const initialCoords = hasSavedCoords ? [savedLat, savedLng] : [10.3157, 123.8854];

        mapInstance = window.L.map(mapEl, {
            center: initialCoords,
            zoom: hasSavedCoords ? 15 : 13,
            scrollWheelZoom: true,
        });

        applyTileTheme();

        if (hasSavedCoords) {
            placePin(savedLat, savedLng, 15);
        }

        mapInstance.on('click', function (event) {
            const lat = event.latlng.lat;
            const lng = event.latlng.lng;
            placePin(lat, lng);
            void reverseGeocodeAndFill(lat, lng);
        });

        if (searchBtn && !searchBtn.dataset.bound) {
            searchBtn.dataset.bound = '1';
            searchBtn.addEventListener('click', function () {
                void searchPlaces();
            });
        }

        if (searchInput && !searchInput.dataset.bound) {
            searchInput.dataset.bound = '1';
            searchInput.addEventListener('keydown', function (event) {
                if (event.key === 'Enter') {
                    event.preventDefault();
                    void searchPlaces();
                }
            });
        }

        if (locateBtn && !locateBtn.dataset.bound) {
            locateBtn.dataset.bound = '1';
            locateBtn.addEventListener('click', function () {
                if (!navigator.geolocation) return;
                locateBtn.disabled = true;
                navigator.geolocation.getCurrentPosition(
                    function (pos) {
                        locateBtn.disabled = false;
                        placePin(pos.coords.latitude, pos.coords.longitude, 16);
                        void reverseGeocodeAndFill(pos.coords.latitude, pos.coords.longitude);
                    },
                    function () {
                        locateBtn.disabled = false;
                    },
                    { enableHighAccuracy: true, timeout: 8000 }
                );
            });
        }

        mapInitialized = true;
        refreshMapSize();
    }

    window.initRunMapPicker = initRunMapPicker;

    const cardMapInstances = [];

    async function initRunCardMaps() {
        const cardEls = document.querySelectorAll('.run-card-map[data-lat][data-lng]');
        if (!cardEls.length) return;

        try {
            await ensureLeafletLoaded();
        } catch {
            return;
        }
        if (typeof window.L === 'undefined') return;

        cardEls.forEach(function (el) {
            if (el.dataset.mapReady === '1') return;

            const lat = parseFloat(el.dataset.lat || '');
            const lng = parseFloat(el.dataset.lng || '');
            if (Number.isNaN(lat) || Number.isNaN(lng)) return;

            const cardMap = window.L.map(el, {
                center: [lat, lng],
                zoom: 15,
                zoomControl: false,
                attributionControl: false,
                dragging: false,
                touchZoom: false,
                scrollWheelZoom: false,
                doubleClickZoom: false,
                boxZoom: false,
                keyboard: false,
            });

            window.L.tileLayer(
                'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
                { maxZoom: 19 }
            ).addTo(cardMap);

            const pinIcon = window.L.divIcon({
                className: 'reqclub-card-pin',
                html: '<i class="fa-solid fa-location-dot"></i>',
                iconSize: [28, 28],
                iconAnchor: [14, 28],
            });

            window.L.marker([lat, lng], {
                icon: pinIcon,
                interactive: false,
            }).addTo(cardMap);

            el.dataset.mapReady = '1';
            cardMapInstances.push(cardMap);
        });
    }

    function refreshRunCardMaps() {
        cardMapInstances.forEach(function (m) {
            m.invalidateSize();
        });
    }

    window.initRunMapPicker = initRunMapPicker;
    window.initRunCardMaps = initRunCardMaps;
    window.refreshRunCardMaps = refreshRunCardMaps;

    document.addEventListener('DOMContentLoaded', function () {
        void initRunCardMaps();

        const { modal, mapEl } = getElements();
        if (!mapEl) return;

        if (!modal || !modal.classList.contains('hidden')) {
            void initRunMapPicker();
        }

        if (modal && typeof MutationObserver !== 'undefined') {
            const observer = new MutationObserver(function () {
                const isHidden =
                    modal.classList.contains('hidden') ||
                    window.getComputedStyle(modal).display === 'none';
                if (!isHidden) {
                    requestAnimationFrame(function () {
                        void initRunMapPicker();
                    });
                }
            });
            observer.observe(modal, {
                attributes: true,
                attributeFilter: ['class', 'style'],
            });
        }
    });
})();