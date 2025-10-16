<script lang="ts">
	import { afterNavigate, beforeNavigate } from "$app/navigation";

    type DataType = { products: any, cacheStatus: boolean };
    let { data }: { data: DataType } = $props();
    let products: any = $state(data.products || []);
    let cacheStatus = $state(data.cacheStatus || false);

</script>
<h1>Products</h1>
<div class="info">
<p >
    Products fetched from <a href="https://api.escuelajs.co/api/v1/products" target="_blank" rel="noopener noreferrer">api.escuelajs.co</a> will be cached for 10 seconds.
</p>
<p>Data from Cache: <span>{cacheStatus}</span></p>

</div>

{#if products && products.length > 0}
    <ul class="flex-col list">
        {#each products as product}
            <li class="flex-col item">
                <h2 class="title">
                    {product.id} - {product.title}
                </h2>
                <p class="price">Price: ${product.price}</p>
                <span class="label">{product.category.name}</span>

                <p >{product.description}</p>
                <div class="flex-row">
                    {#each product.images as image}
                        <img src={image} alt={product.title} width="100" />
                    {/each}
                </div>
            </li>
            
        {/each}
    </ul>
{:else}
    <p>No products available.</p>
{/if}

<style>
    .flex-row {
        display: flex;
        flex-direction: row;
        flex-wrap: wrap;
        align-items: flex-start;
        gap: 10px;
        margin-bottom: 20px;
    }
    .flex-col {
        display: flex;
        flex-direction: column;
        flex-wrap: wrap;
        align-items: flex-start;
        justify-self: center;
    }
    .title{
        font-size: 1.5rem;
        margin: 0;
        
    }
    .label {
        font-weight: bold;
        border-radius: 20px;
        height: 3;
        background-color: orangered;
        color: aliceblue;
        width: fit-content;
        padding-inline: 10px;
        padding-block: 5px;
        margin-top: 10px;
        text-transform: lowercase;

    }
    .price {
        font-weight: bold;
        margin: 5px 0;
        position: absolute;
        right: 25px;
        top: 10px;
        font-size: 1.5rem;
    }
    img {
        border-radius: 10%;
        max-width: 100px   ;
    }
    .list{
        list-style: none;
        padding: 0;
        padding-inline: 10px;
        gap: 10px;
        box-sizing: border-box;
        max-width: 1200px;

    }
    .item{
        list-style: none;
        background-color: rgba(236, 237, 237, 0.576);
        padding-left: 25px;
        display: flex;
        flex-direction: column;
        width: 100%;
        box-sizing: border-box;
        position: relative;
        padding-inline: 15px;
        padding-block: 15px;
        border-radius: 20px;

    }
    .info{
        font-style: italic;
        border-color: #81abab;
        border-width: 3px;
        padding: 10px;
        width: fit-content;
        align-self: center;
        display: flex;
        justify-self: center;
        flex-direction: column;
        font-size: 1.2rem;
        border-radius: 10px;
        gap: 10px;
        
    }
    .info p{
        margin: 0;  
        padding: 0;

    }
   
    
    @media (max-width: 600px) {
        .price{
           position: relative;
              right: 0;
              top: 0;
        }
      
    }
</style>