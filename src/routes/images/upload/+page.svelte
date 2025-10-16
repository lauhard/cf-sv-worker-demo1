<script lang="ts">
    interface ImageItem {
        id: string;
        file: File;
        preview: string;
        displayName: string;
        originalExtension: string;
    }

    let images: ImageItem[] = $state([]);

    const createImageItem = (file: File): ImageItem => {
        const { name, extension } = parseFileName(file.name);
        return {
            id: crypto.randomUUID(),
            file,
            preview: URL.createObjectURL(file),
            displayName: name,
            originalExtension: extension
        };
    };

    const parseFileName = (fileName: string) => {
        const lastDotIndex = fileName.lastIndexOf('.');
        if (lastDotIndex === -1) {
            return { name: fileName, extension: '' };
        }
        return {
            name: fileName.substring(0, lastDotIndex),
            extension: fileName.substring(lastDotIndex)
        };
    };

    const handleImages = async (e: Event ) => {
        const target = e.target as HTMLInputElement;
        if (target.files) {
            const newImages = Array.from(target.files).map(createImageItem);
            images = [...images, ...newImages];
            
            // Clear the input for next upload
            target.value = '';
        }
    };

    const updateImageName = (imageId: string, newName: EventTarget | null) => {
        const imageIndex = images.findIndex(img => img.id === imageId);
        if (imageIndex !== -1) {
            const imageItem = images[imageIndex];
            let name = (newName as HTMLInputElement).value;
            const fullName = name + imageItem.originalExtension;

            // Create new File with updated name
            const newFile = new File([imageItem.file], fullName, { 
                type: imageItem.file.type 
            });
            
            images[imageIndex] = {
                ...imageItem,
                displayName: name,
                file: newFile
            };
            images = [...images];
        }
    };

    const removeImage = (imageId: string) => {
        const imageItem = images.find(img => img.id === imageId);
        if (imageItem) {
            // Clean up object URL to prevent memory leaks
            URL.revokeObjectURL(imageItem.preview);
            images = images.filter(img => img.id !== imageId);
        }
    };

    const uploadImages = async () => {
        //fetch from server internal api
        const fetchPromises = images.map(image => {
            const formData = new FormData();
            formData.append('image', image.file);
            console.log("image to upload", image.file, image)
            return fetch('/api/images', {
                method: 'PUT',
                body: formData
            });
        });
        const responses = await Promise.all(fetchPromises);
        console.log("Upload responses:", responses);
        // Optionally handle responses, show success/failure messages, etc.
        // Clear images after upload
       // images.forEach(img => URL.revokeObjectURL(img.preview));
        images = [];
    }

    // Cleanup on component destroy
    $effect(() => {
        return () => {
            images.forEach(img => URL.revokeObjectURL(img.preview));
        };
    });
</script>

<section>
    <h1>Image Uploadxx</h1>
    <fieldset>
        <label for="image-upload">Choose an image to upload:</label>
        <input onchange="{(e) => handleImages(e)}" type="file" id="image-upload" name="image" accept="image/*" />
        <button onclick="{uploadImages}" type="submit">Upload</button>
    </fieldset>
    <h2>Image Previews</h2>
    <div class="preview-images">
        {#each images as image}
            <div class="image-item">
                <button onclick="{() => removeImage(image.id)}" class="remove-btn">×</button>
                <img src="{image.preview}" alt="{image.displayName}" width="200" />
                <div class="image-controls">
                    <input 
                        type="text" 
                        bind:value="{image.displayName}"
                        oninput="{(e) => updateImageName(image.id, e.target)}"
                        placeholder="Enter image name"
                    />
                    <span class="file-extension">{image.originalExtension}</span>
                </div>
            </div>
        {/each}
    </div>
</section>

<style>
    .preview-images {
        display: flex;
        flex-direction: row;
        gap: .5rem;
        flex-wrap: wrap;
        margin-bottom: 2rem;
    }
    .image-item {
        display: flex;
        align-items: space-between;
        flex-direction: column;
        justify-content: space-between;
        gap: .5rem;
        padding: .5rem;
        border: 1px solid #ddd;
        border-radius: 8px;
        background: #f9f9f9;
        height: 190px;
        position: relative;
        z-index: 10;
    }
    
    .image-controls {
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }
    input[type="text"] {
       width: 120px;
       margin: 0;
       background-color: #f9f9f9;
       outline: none;
    }
    .image-controls input {
        padding: 0.5rem;
        border: 1px solid #f9f9f9;
        border-radius: 4px;
        font-weight: bold;
        color: rgb(36, 35, 36);
    }
    .image-controls input:focus {
        border-color: #0ba1b1;
        background-color: white;
    }
     .image-controls input:hover {
        border-color: #0ba1b1;
        background-color: white;
        transition: all .2s ease-in-out;
    }
    
    .file-extension {
        color: #eeeeee;
        font-weight: bold;
        padding: 0.5rem;
        background: #0ba1b1;
        border-radius: 4px;
        font-family: monospace;
    }
    .remove-btn{
        position: absolute;
        border-radius: 50%;
        z-index:0;
        opacity: 0;
    }
    .image-item:hover {
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
        z-index: 1;
        scale: 1.01;
        transition: all .2s ease-in-out;
    }
    .image-item:hover .remove-btn {
        background: #0ba1b1;
        color: white;
        border: none;
        border-radius: 50%;
        width: 25px;
        height: 25px;
        cursor: pointer;
        font-size: 18px;
        display: flex;
        align-items: center;
        justify-content: center;
        position: absolute;
        top: -8px;
        right: -8px;
        z-index: 10;
        opacity: 1;
        transition: all .2s ease-in-out;
    }
    
    .image-item:hover .remove-btn:hover {
        background: #ed3704;
    }
    
    img {
        border-radius: 4px;
        object-fit: cover;
        height: 150px;
        z-index: 1;

    }
</style>