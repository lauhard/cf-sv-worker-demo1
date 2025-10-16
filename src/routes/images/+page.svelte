<script lang="ts">
    interface ListedObjects {
        objects: Array<R2Object>;
    }
    let { data } = $props();
    let listedObjects = $state<ListedObjects>(data.listedObjects);
    console.log("image data: ", listedObjects);
</script>
<nav>
    <a href="/images/upload">Upload Image</a>
</nav>
<h1>Bucket Images</h1>

<div class="image-gallery">
    {#if listedObjects && listedObjects.objects.length > 0}
        <ul>
            {#each listedObjects.objects as obj}
                <li>
                    <a href={`https://images.alau.at/${obj.key}`}>
                        <img src={`https://images.alau.at/${obj.key}`} alt={obj.key} width="150" />
                    </a>
                    <p>{obj.key}</p>
                </li>
            {/each}
        </ul>
    {:else}
        <p>No images found in the bucket.</p>
    {/if}
</div>