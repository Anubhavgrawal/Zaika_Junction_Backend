import foodModel from "../models/foodModel.js";

const searchFood = async ({ maxPrice, category, name }) => {
  const filter = {};

  if (maxPrice) {
    filter.price = { $lte: maxPrice };
  }

  if (category) {
    filter.category = { $regex: category, $options: "i" };
  }

  if (name) {
    filter.name = { $regex: name, $options: "i" };
  }

  const foods = await foodModel.find(filter).limit(10);

return foods;
};

export { searchFood };